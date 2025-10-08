# 📧 NestJS Email Template Module — ChatGPT-5 Integration Guide

> **Author:** ChatGPT-5 (NestJS Expert)  
> **Purpose:** create HTML templates, save them in body, which is a column in the database, view them in real time  ,Render and send dynamic HTML email templates with Handlebars, integrated validations, and clean architecture.

---

## 🧩 Context Overview

This module handles the **rendering and optional sending of HTML email templates** stored in the database.

It supports:

- Dynamic placeholders (`<<variable>>`)
- Handlebars engine with helpers
- Full DTO + validation
- TypeORM integration
- Modular NestJS structure

---

## ⚙️ Main Objective

Implement a **single use case** (`PostEmailTemplateSendUseCase`) that:

1. Validates inputs (IDs, recipients, content)
2. Fetches the template from the database
3. Renders subject and body using Handlebars
4. Returns the rendered output ready for delivery
5. (Optionally) Sends the email via SES or SMTP

---

## 🧠 Full Use Case Implementation

```ts
import {
  BadRequestException,
  Inject,
  Injectable,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import Handlebars, { RuntimeOptions } from 'handlebars';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { EmailTemplate } from '../../entities/email-template.entity';
import { PostEmailTemplateSendDto } from './post-email-template-send.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateSendUseCase {
  private helpersRegistered = false;

  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  /** ---------- Internal Helpers ---------- */

  private toStringArray(input?: string | string[]): string[] {
    if (!input) return [];
    if (Array.isArray(input)) return input.map((s) => `${s}`.trim()).filter(Boolean);
    return `${input}`
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private isEmail(s: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  }

  private validateRecipients(to: string[], cc: string[], cco: string[]) {
    if (!to?.length) throw new BadRequestException('Missing required field: to');
    const invalid = [...to, ...cc, ...cco].filter((e) => !this.isEmail(e));
    if (invalid.length) {
      throw new BadRequestException(`Invalid email(s): ${invalid.join(', ')}`);
    }
  }

  private normalizeDelimiters(tpl?: string): string {
    return (tpl ?? '').replace(/<<\s*/g, '{{').replace(/\s*>>/g, '}}');
  }

  private ensureHelpers() {
    if (this.helpersRegistered) return;

    Handlebars.registerHelper('uppercase', (v: string) => (v ?? '').toUpperCase());
    Handlebars.registerHelper('default', (v: any, dflt: any) =>
      (v === undefined || v === null || v === '') ? dflt : v,
    );
    Handlebars.registerHelper('ifEq', function (a, b, options) {
      // @ts-ignore
      return a === b ? options.fn(this) : options.inverse(this);
    });

    this.helpersRegistered = true;
  }

  private buildContext<T extends object>(raw: T): T {
    return new Proxy(raw ?? ({} as T), {
      get(target, prop) {
        const v = (target as any)[prop];
        return v === undefined ? '' : v;
      },
    });
  }

  private compile(tpl: string, ctx: object): string {
    this.ensureHelpers();
    const safeTpl = this.normalizeDelimiters(tpl);
    const template = Handlebars.compile(safeTpl, { noEscape: false });
    const runtimeOpts: RuntimeOptions = {
      allowProtoMethodsByDefault: false,
      allowProtoPropertiesByDefault: false,
    };
    return template(ctx, runtimeOpts);
  }

  /** ---------- Main Use Case ---------- */
  async execute(dto: PostEmailTemplateSendDto): Promise<any> {
    const id = dto?.id;
    const to = this.toStringArray(dto?.to as any);
    const cc = this.toStringArray(dto?.cc as any);
    const cco = this.toStringArray(dto?.cco as any);
    const content = (dto?.content ?? {}) as Record<string, any>;

    if (!id) throw new BadRequestException('Template ID is required');
    this.validateRecipients(to, cc, cco);

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    const emailTemplate = await emailTemplateRepository.findOne({
      where: { id, isActive: true },
    });

    if (!emailTemplate) throw new BadRequestException('Email template not found');

    const ctx = this.buildContext(content);
    const renderedSubject = this.compile(emailTemplate.subject ?? '', ctx);
    const renderedHtml = this.compile(emailTemplate.body ?? '', ctx);

    return {
      template: {
        id: emailTemplate.id,
        name: emailTemplate.name,
        lang: (emailTemplate as any).lang ?? null,
      },
      recipients: { to, cc, cco },
      rendered: { subject: renderedSubject, html: renderedHtml },
      raw: {
        subjectTemplate: emailTemplate.subject,
        bodyTemplate: emailTemplate.body,
      },
    };
  }
}
