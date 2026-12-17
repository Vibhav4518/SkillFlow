import {db, type IDatabaseClient,} from "../../../infrastructure/database/db.client.js";
import type { SkillEntity } from "../entities/skill.entity.js";
import type { CreateSkillDTO, UpdateSkillDTO } from "../dtos/skill.dto.js";

export interface ISkillRepository {
  findAll(): Promise<SkillEntity[]>;

  findPaginated?(query: { page: number; limit: number; search?: string }): Promise<{
    items: SkillEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;

  findById(id: string): Promise<SkillEntity | null>;

  findByName(name: string): Promise<SkillEntity | null>;

  create(dto: CreateSkillDTO): Promise<SkillEntity>;

  update(id: string, dto: UpdateSkillDTO): Promise<SkillEntity | null>;

  delete(id: string): Promise<boolean>;
}

export class SkillRepository implements ISkillRepository {
  constructor(private readonly client: IDatabaseClient = db) {}

  async findAll(): Promise<SkillEntity[]> {
    return this.client.query<SkillEntity>(
      `
        SELECT
          id,
          name
        FROM skills
        ORDER BY name ASC;
      `,
    );
  }

  async findPaginated(query: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = query;
    const offset = (page - 1) * limit;
    const trimmed = search?.trim();
    const whereSql = trimmed ? `WHERE LOWER(name) LIKE LOWER($1)` : "";
    const countParams = trimmed ? [`%${trimmed}%`] : [];
    const listParams = trimmed ? [`%${trimmed}%`, limit, offset] : [limit, offset];
    const limitIdx = trimmed ? "$2" : "$1";
    const offsetIdx = trimmed ? "$3" : "$2";

    const [items, countRows] = await Promise.all([
      this.client.query<SkillEntity>(
        `SELECT id, name FROM skills ${whereSql} ORDER BY name ASC LIMIT ${limitIdx} OFFSET ${offsetIdx};`,
        listParams
      ),
      this.client.query<{ total: string }>(
        `SELECT COUNT(*)::text AS total FROM skills ${whereSql};`,
        countParams
      ),
    ]);
    const total = Number(countRows[0]?.total || 0);
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findById(id: string): Promise<SkillEntity | null> {
    return this.client.queryOne<SkillEntity>(
      `
        SELECT
          id,
          name
        FROM skills
        WHERE id = $1
        LIMIT 1;
      `,
      [id],
    );
  }

  async findByName(name: string): Promise<SkillEntity | null> {
    return this.client.queryOne<SkillEntity>(
      `
        SELECT
          id,
          name
        FROM skills
        WHERE LOWER(name) = LOWER($1)
        LIMIT 1;
      `,
      [name],
    );
  }

  async create(dto: CreateSkillDTO): Promise<SkillEntity> {
    const skill = await this.client.queryOne<SkillEntity>(
      `
        INSERT INTO skills (
          id,
          name
        )
        VALUES (
          gen_random_uuid(),
          $1
        )
        RETURNING
          id,
          name;
      `,
      [dto.name],
    );

    if (!skill) {
      throw new Error("Failed to create skill");
    }

    return skill;
  }

  async update(id: string, dto: UpdateSkillDTO): Promise<SkillEntity | null> {
    return this.client.queryOne<SkillEntity>(
      `
        UPDATE skills
        SET
          name = COALESCE($2, name)
        WHERE id = $1
        RETURNING
          id,
          name;
      `,
      [id, dto.name ?? null],
    );
  }

  async delete(id: string): Promise<boolean> {
    const affectedRows = await this.client.execute(
      `
        DELETE FROM skills
        WHERE id = $1;
      `,
      [id],
    );

    return affectedRows > 0;
  }
}
