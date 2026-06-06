import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

type UserWithRole = User & { role: Role };

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private mapUser(user: UserWithRole) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role.name,
      roleLabel: user.role.description,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString().slice(0, 10),
    };
  }

  async findAll() {
    const list = await this.prisma.user.findMany({
      include: { role: true },
      orderBy: { id: 'asc' },
    });
    return list.map((u) => this.mapUser(u));
  }

  async create(dto: CreateUserDto) {
    const role = await this.resolveRole(dto.role);
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Пользователь с таким email уже существует');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        fullName: dto.fullName,
        passwordHash,
        roleId: role.id,
        isActive: dto.isActive ?? true,
      },
      include: { role: true },
    });
    return this.mapUser(user);
  }

  async update(id: number, dto: UpdateUserDto, actorId: number) {
    const user = await this.findUserOrThrow(id);

    if (dto.isActive === false && id === actorId) {
      throw new BadRequestException('Нельзя заблокировать собственную учётную запись');
    }

    let roleId = user.roleId;
    if (dto.role) {
      const role = await this.resolveRole(dto.role);
      roleId = role.id;
    }

    await this.ensureAdminRemains(user, {
      nextRoleId: roleId,
      nextIsActive: dto.isActive ?? user.isActive,
    });

    if (dto.email && dto.email !== user.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existing) {
        throw new ConflictException('Пользователь с таким email уже существует');
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        email: dto.email,
        fullName: dto.fullName,
        roleId,
        isActive: dto.isActive,
      },
      include: { role: true },
    });
    return this.mapUser(updated);
  }

  async updatePassword(id: number, password: string) {
    await this.findUserOrThrow(id);
    const passwordHash = await bcrypt.hash(password, 10);
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
    return { success: true };
  }

  private async findUserOrThrow(id: number): Promise<UserWithRole> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  private async resolveRole(roleName: string) {
    const role = await this.prisma.role.findUnique({
      where: { name: roleName },
    });
    if (!role) throw new BadRequestException('Указана несуществующая роль');
    return role;
  }

  private async ensureAdminRemains(
    user: UserWithRole,
    next: { nextRoleId: number; nextIsActive: boolean },
  ) {
    if (user.role.name !== 'admin') return;

    const adminRole = await this.prisma.role.findUnique({
      where: { name: 'admin' },
    });
    if (!adminRole) return;

    const activeAdmins = await this.prisma.user.count({
      where: { roleId: adminRole.id, isActive: true },
    });

    const demotingAdmin =
      next.nextRoleId !== adminRole.id || next.nextIsActive === false;

    if (activeAdmins <= 1 && demotingAdmin) {
      throw new BadRequestException(
        'В системе должен остаться хотя бы один активный администратор',
      );
    }
  }
}
