import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { Task } from 'src/entities/task.entity';
import { User } from 'src/entities/user.entity';
import { AppDataSource } from 'src/database/data-soruce.core';

@Injectable()
export class TasksService {
  private tasksRepository: Repository<Task>;
  constructor() {
    this.tasksRepository = AppDataSource.getRepository(Task);
  }

  async create(dto: CreateTaskDto, user: User): Promise<Task> {
    try {
      const task = this.tasksRepository.create({ ...dto, userId: user.id });
      return await this.tasksRepository.save(task);
    } catch (error) {
      throw new InternalServerErrorException('Error al crear la tarea');
    }
  }

  async findAll(query: QueryTasksDto, user: User) {
    try {
      const page = parseInt(query.page || '1') || 1;
      const limit = parseInt(query.limit || '10') || 10;
      const skip = (page - 1) * limit;
      const sortBy = query.sortBy || 'createdAt';
      const order = query.order || 'DESC';

      const qb = this.tasksRepository
        .createQueryBuilder('task')
        .where('task.userId = :userId', { userId: user.id });

      if (query.status) {
        qb.andWhere('task.status = :status', { status: query.status });
      }

      if (query.search) {
        qb.andWhere(
          '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
          { search: `%${query.search}%` },
        );
      }

      const allowedSortFields = [
        'createdAt',
        'updatedAt',
        'title',
        'status',
        'dueDate',
      ];
      const safeSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : 'createdAt';

      qb.orderBy(`task.${safeSortBy}`, order === 'ASC' ? 'ASC' : 'DESC');
      qb.skip(skip).take(limit);

      const [data, total] = await qb.getManyAndCount();

      return {
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener las tareas');
    }
  }

  async findOne(id: string, user: User): Promise<Task> {
    try {
      const task = await this.tasksRepository.findOne({ where: { id } });

      if (!task) {
        throw new NotFoundException(`Tarea con id "${id}" no encontrada`);
      }

      if (task.userId !== user.id) {
        throw new ForbiddenException('No tienes acceso a esta tarea');
      }

      return task;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      )
        throw error;
      throw new InternalServerErrorException('Error al buscar la tarea');
    }
  }

  async update(id: string, dto: UpdateTaskDto, user: User): Promise<Task> {
    try {
      const task = await this.findOne(id, user);
      Object.assign(task, dto);
      return await this.tasksRepository.save(task);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      )
        throw error;
      throw new InternalServerErrorException('Error al actualizar la tarea');
    }
  }

  async remove(id: string, user: User): Promise<void> {
    try {
      const task = await this.findOne(id, user);
      await this.tasksRepository.remove(task);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      )
        throw error;
      throw new InternalServerErrorException('Error al eliminar la tarea');
    }
  }
}
