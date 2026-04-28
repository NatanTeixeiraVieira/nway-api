import { PageProviders } from '@/core/personalization/page/application/constants/providers';
import { PageOutputMapper } from '@/core/personalization/page/application/outputs/page.output';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import { PageTypeOrmRepository } from '@/core/personalization/page/infra/database/typeorm/repositories/page-typeorm.repository';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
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
    TypeOrmModule.forFeature([PageSchema]),
    MongooseModule.forRootAsync({
      inject: [Providers.ENV_CONFIG_SERVICE],
      useFactory: (configService: EnvConfigService) => ({
        // auth: {
        //   username: 'root',
        //   password: 'root',
        // },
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
      provide: PageProviders.PAGE_CONTENT_SERVICE,
      useClass: PageContentMongodbService,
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
  ],
})
export class PageModule {}
