import { Author } from '../entities/author.entity';

export class ResponseAuthorDto {
  message: string;
  error: string | null;
  data: Author | Author[] | null;
}
