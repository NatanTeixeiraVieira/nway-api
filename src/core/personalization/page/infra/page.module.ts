import { EditLockQuery } from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockProviders } from '@/core/establishment/edit-lock/application/constants/providers';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockModule } from '@/core/establishment/edit-lock/infra/edit-lock.module';
import { PageProviders } from '@/core/personalization/page/application/constants/providers';
import { PageOutputMapper } from '@/core/personalization/page/application/outputs/page.output';
import { PageQuery } from '@/core/personalization/page/application/queries/page.query';
import { PageContentSanitizer } from '@/core/personalization/page/application/services/page-content-sanitizer.service';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { DeletePageUseCase } from '@/core/personalization/page/application/usecases/delete/delete-page.usecase';
import { FindAllEstablishmentPagesUseCase } from '@/core/personalization/page/application/usecases/find-all/find-all-pages-by-establishment.usecase';
import { FindOneEstablishmentPageUseCase } from '@/core/personalization/page/application/usecases/find-one/find-one.usecase';
import { FindPublishedPageBySlugUseCase } from '@/core/personalization/page/application/usecases/find-published-page-by-slug/find-published-page-by-slug.usecase';
import { FindPublishedPagesUseCase } from '@/core/personalization/page/application/usecases/find-published-pages/find-published-pages.usecase';
import { TogglePageActiveUseCase } from '@/core/personalization/page/application/usecases/toggle-active/toggle-active-page.usecase';
import { UpdatePageUseCase } from '@/core/personalization/page/application/usecases/update/update-page.usecase';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import { PageTypeOrmQuery } from '@/core/personalization/page/infra/database/typeorm/query/page-typeorm.query';
import { PageTypeOrmRepository } from '@/core/personalization/page/infra/database/typeorm/repositories/page-typeorm.repository';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
import { GrapesJsPageContentSanitizer } from '@/core/personalization/page/infra/services/page-content-sanitizer/grapesjs/grapesjs-page-content-sanitizer.service';
import { PageContentMongodbService } from '@/core/personalization/page/infra/services/page-content/mongodb/page-content-mongodb.service';
import {
  ContentSchema,
  PageContent,
} from '@/core/personalization/page/infra/services/page-content/mongodb/page-content.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PageController } from './controllers/page.controller';

@Module({
  imports: [
    DatabaseModule,
    EditLockModule,
    TypeOrmModule.forFeature([PageSchema]),
    MongooseModule.forRootAsync({
      inject: [Providers.ENV_CONFIG_SERVICE],
      useFactory: (configService: EnvConfigService) => ({
        uri: configService.getMongoUri(),
      }),
    }),
    MongooseModule.forFeature([
      { name: PageContent.name, schema: ContentSchema },
    ]),
  ],
  controllers: [PageController],
  providers: [
    PageOutputMapper,
    {
      provide: PageProviders.PAGE_REPOSITORY,
      useClass: PageTypeOrmRepository,
    },
    {
      provide: PageProviders.PAGE_QUERY,
      useClass: PageTypeOrmQuery,
    },
    {
      provide: PageProviders.PAGE_CONTENT_SERVICE,
      useClass: PageContentMongodbService,
    },
    {
      provide: PageProviders.PAGE_CONTENT_SANITIZER,
      useClass: GrapesJsPageContentSanitizer,
    },
    {
      provide: CreatePageUseCase,
      useFactory: (
        uow: UnitOfWork,
        pageRepository: PageRepository,
        pageContentService: PageContentService,
        loggedUserService: LoggedUserService,
        pageOutputMapper: PageOutputMapper,
      ) => {
        return new CreatePageUseCase(
          uow,
          pageRepository,
          pageContentService,
          loggedUserService,
          pageOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PageProviders.PAGE_REPOSITORY,
        PageProviders.PAGE_CONTENT_SERVICE,
        Providers.LOGGED_USER_SERVICE,
        PageOutputMapper,
      ],
    },
    {
      provide: UpdatePageUseCase,
      useFactory: (
        uow: UnitOfWork,
        pageRepository: PageRepository,
        pageContentService: PageContentService,
        pageContentSanitizer: PageContentSanitizer,
        loggedUserService: LoggedUserService,
        assertEditLockService: AssertEditLockService,
      ) => {
        return new UpdatePageUseCase(
          uow,
          pageRepository,
          pageContentService,
          pageContentSanitizer,
          loggedUserService,
          assertEditLockService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PageProviders.PAGE_REPOSITORY,
        PageProviders.PAGE_CONTENT_SERVICE,
        PageProviders.PAGE_CONTENT_SANITIZER,
        Providers.LOGGED_USER_SERVICE,
        EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      ],
    },
    {
      provide: DeletePageUseCase,
      useFactory: (
        uow: UnitOfWork,
        pageRepository: PageRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeletePageUseCase(uow, pageRepository, loggedUserService);
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PageProviders.PAGE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: TogglePageActiveUseCase,
      useFactory: (
        uow: UnitOfWork,
        pageRepository: PageRepository,
        pageContentService: PageContentService,
        loggedUserService: LoggedUserService,
      ) => {
        return new TogglePageActiveUseCase(
          uow,
          pageRepository,
          pageContentService,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        PageProviders.PAGE_REPOSITORY,
        PageProviders.PAGE_CONTENT_SERVICE,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindAllEstablishmentPagesUseCase,
      useFactory: (
        pageQuery: PageQuery,
        loggedUserService: LoggedUserService,
        editLockQuery: EditLockQuery,
      ) => {
        return new FindAllEstablishmentPagesUseCase(
          pageQuery,
          loggedUserService,
          editLockQuery,
        );
      },
      inject: [
        PageProviders.PAGE_QUERY,
        Providers.LOGGED_USER_SERVICE,
        EditLockProviders.EDIT_LOCK_QUERY,
      ],
    },
    {
      provide: FindOneEstablishmentPageUseCase,
      useFactory: (
        pageQuery: PageQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindOneEstablishmentPageUseCase(
          pageQuery,
          loggedUserService,
        );
      },
      inject: [PageProviders.PAGE_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: FindPublishedPagesUseCase,
      useFactory: (pageQuery: PageQuery) => {
        return new FindPublishedPagesUseCase(pageQuery);
      },
      inject: [PageProviders.PAGE_QUERY],
    },
    {
      provide: FindPublishedPageBySlugUseCase,
      useFactory: (pageQuery: PageQuery) => {
        return new FindPublishedPageBySlugUseCase(pageQuery);
      },
      inject: [PageProviders.PAGE_QUERY],
    },
  ],
})
export class PageModule {}
