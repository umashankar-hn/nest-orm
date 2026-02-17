import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from 'src/typeorm/entities/Post';
import { Profile } from 'src/typeorm/entities/Profile';
import { User } from 'src/typeorm/entities/User';

import {
  CreateUserParams,
  CreateUserPostsParams,
  CreateUserProfileParams,
  UpdateUserParams,
} from 'src/users/utils/types';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepositry: Repository<User>,
    @InjectRepository(Profile)
    private readonly profileRepositry: Repository<Profile>,
    @InjectRepository(Post)
    private readonly postRepositry: Repository<Post>,
  ) {}
 
  fetchUsers() {
    return this.userRepositry.find({ relations: ['posts'] });
  }

  createUser(user: CreateUserParams) {
    let newUser = this.userRepositry.create({ ...user, createdAt: new Date() });
    return this.userRepositry.save(newUser);
  }

  findUserById(id) {
    return this.userRepositry.findOne({
      where: { id },
      relations: ['profile'],
    });
  }

  updateUserById(id, user: UpdateUserParams) {
    return this.userRepositry.update({ id: parseInt(id) }, { ...user });
  }

  deleteUserById(id) {
    return this.userRepositry.delete({ id: parseInt(id) });
  }

  async createProfile(id: number, profileDetails: CreateUserProfileParams) {
    let user = await this.userRepositry.findOneBy({ id });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    let newProfile = this.profileRepositry.create({ ...profileDetails });
    let savedProfile = await this.profileRepositry.save(newProfile);
    user.profile = savedProfile;
    return this.userRepositry.save(user);
  }

  async createPost(id: number, postDetails: CreateUserPostsParams) {
    let user = await this.userRepositry.findOneBy({ id });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    let newPost = this.postRepositry.create({
      title: postDetails.title,
      description: postDetails.description,
      user,
    });

    return this.postRepositry.save(newPost);
  }
}
