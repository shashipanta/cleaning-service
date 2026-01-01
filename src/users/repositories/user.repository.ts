// import { Injectable } from "@nestjs/common";


// @Injectable()
// export class UserRepository{

//     constructor(
//         @InjectRepository(User)
//         private readonly userRepository: Repository<User>,
//     ) {}

//     async findActiveUsers(): Promise<User[]> {
//         return this.userRepository.find({ where: { status: 'ACTIVE' } });
//     }
// }