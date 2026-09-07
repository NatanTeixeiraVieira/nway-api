import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { PageOutputMapper } from '@/core/personalization/page/application/outputs/page.output';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { CreatePageUseCase } from '@/core/personalization/page/application/usecases/create/create-page.usecase';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreatePageUseCase unit tests', () => {
  let sut: CreatePageUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let pageRepository: jest.Mocked<PageRepository>;
  let pageContentService: jest.Mocked<PageContentService>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let pageOutputMapper: { toOutput: jest.Mock };

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
    roleName: 'Establishment Admin',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    pageRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      existsByLabelAndEstablishmentId: jest.fn().mockResolvedValue(false),
      existsBySlugAndEstablishmentId: jest.fn().mockResolvedValue(false),
      findLastPositionByEstablishmentId: jest.fn().mockResolvedValue(null),
      countByEstablishmentId: jest.fn().mockResolvedValue(0),
    } as unknown as jest.Mocked<PageRepository>;

    pageContentService = {
      findByContentId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      validate: jest.fn(),
      findMainInfos: jest.fn(),
    } as unknown as jest.Mocked<PageContentService>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    pageOutputMapper = {
      toOutput: jest.fn((page) => page.toJSON()),
    };

    sut = new CreatePageUseCase(
      uow,
      pageRepository,
      pageContentService,
      loggedUserService,
      pageOutputMapper as unknown as PageOutputMapper,
    );
  });

  it('should throw ConflictError when the establishment already has the maximum number of pages', async () => {
    pageRepository.countByEstablishmentId.mockResolvedValueOnce(5);

    await expect(
      sut.execute({ title: 'Sobre Nós', menuLabel: 'Sobre Nós' }),
    ).rejects.toThrow(new ConflictError(PageErrorCodeApp.PAGE_LIMIT_REACHED));

    expect(
      pageRepository.existsByLabelAndEstablishmentId,
    ).not.toHaveBeenCalled();
    expect(pageRepository.create).not.toHaveBeenCalled();
  });

  it('should create the page when the establishment is below the maximum number of pages', async () => {
    pageRepository.countByEstablishmentId.mockResolvedValueOnce(4);

    await sut.execute({ title: 'Sobre Nós', menuLabel: 'Sobre Nós' });

    expect(pageRepository.create).toHaveBeenCalledTimes(1);
  });
});
