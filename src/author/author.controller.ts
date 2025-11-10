import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Logger,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthorService } from './author.service';
import { CreateAuthorDto } from './dto/create-author.dto';
import { UpdateAuthorDto } from './dto/update-author.dto';
import { ResponseAuthorDto } from './dto/response-author.dto';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('author')
export class AuthorController {
  constructor(private readonly authorService: AuthorService) {}
  private readonly logger = new Logger(AuthorController.name);

  @Post()
  async create(
    @Body() createAuthorDto: CreateAuthorDto,
  ): Promise<ResponseAuthorDto> {
    await this.authorService.create(createAuthorDto);
    return {
      message: 'Author created successfully',
      error: null,
      data: null,
    };
  }

  @Get()
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Filter by author name',
  })
  async findAll(@Query('name') name: string): Promise<ResponseAuthorDto> {
    const authors = await this.authorService.findAll(name);
    this.logger.log(`Retrieved authors: ${JSON.stringify(authors)}`);
    return {
      message: 'Authors retrieved successfully',
      error: null,
      data: authors,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ResponseAuthorDto> {
    const author = await this.authorService.findOne(+id);
    return {
      message: 'Author retrieved successfully',
      error: null,
      data: author,
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAuthorDto: UpdateAuthorDto,
  ): Promise<ResponseAuthorDto> {
    await this.authorService.update(+id, updateAuthorDto);
    return {
      message: 'Author updated successfully',
      error: null,
      data: null,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.authorService.remove(+id);
    return {
      message: 'Author deleted successfully',
      error: null,
      data: null,
    };
  }
}
