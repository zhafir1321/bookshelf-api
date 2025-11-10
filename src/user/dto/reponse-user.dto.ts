export class ResponseUserDto {
  id: number;
  username: string;
  email: string;
  name: string;
}

export class QueryUserDto {
  name?: { contains: string };
  email?: { contains: string };
  username?: { contains: string };
}
