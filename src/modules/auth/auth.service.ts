import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { SigninDto } from './dto/signin.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    try {
      const user = await this.usersService.create(
        dto.name,
        dto.email,
        dto.password,
      );
      const token = this.generateToken(user.id, user.email);

      return {
        user: { id: user.id, name: user.name, email: user.email },
        token,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException('Error al registrar el usuario');
    }
  }

  async signin(dto: SigninDto) {
    try {
      const user = await this.usersService.findByEmail(dto.email);
      if (!user) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      const isPasswordValid = await bcrypt.compare(dto.password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      const token = this.generateToken(user.id, user.email);

      return {
        user: { id: user.id, name: user.name, email: user.email },
        token,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException('Error al iniciar sesión');
    }
  }

  private generateToken(userId: string, email: string): string {
    try {
      return this.jwtService.sign({ sub: userId, email });
    } catch (error) {
      throw new InternalServerErrorException('Error al generar el token');
    }
  }
}
