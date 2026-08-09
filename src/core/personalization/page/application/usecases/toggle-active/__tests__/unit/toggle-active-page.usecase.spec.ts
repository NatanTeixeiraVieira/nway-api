import { PageErrorCodeApp } from '@/core/personalization/page/application/error/code/page-error-code-app';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { TogglePageActiveUseCase } from '@/core/personalization/page/application/usecases/toggle-active/toggle-active-page.usecase';
import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('TogglePageActiveUseCase unit tests', () => {
  let sut: TogglePageActiveUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let pageRepository: jest.Mocked<PageRepository>;
  let pageContentService: jest.Mocked<PageContentService>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const establishmentId = Id.ensure();

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId,
    roleName: 'Establishment Admin',
  });

  const makePage = (): Page =>
    Page.create({
      title: 'Sobre nós',
      menuLabel: 'Sobre nós',
      establishmentId,
      createdBy: Id.ensure(),
      lastPosition: null,
      contentId: Id.ensure(),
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
      existsByLabelAndEstablishmentId: jest.fn(),
      findLastPositionByEstablishmentId: jest.fn(),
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

    sut = new TogglePageActiveUseCase(
      uow,
      pageRepository,
      pageContentService,
      loggedUserService,
    );
  });

  it('should throw NotFoundError when page does not exist', async () => {
    pageRepository.findById.mockResolvedValue(null);

    await expect(
      sut.execute({ id: Id.ensure().value, isActive: true }),
    ).rejects.toThrow(new NotFoundError(PageErrorCodeApp.PAGE_NOT_FOUND));
  });

  it('should throw BadRequestError when activating a page whose content is still empty', async () => {
    const page = makePage();
    pageRepository.findById.mockResolvedValue(page);
    pageContentService.findByContentId.mockResolvedValue({});

    await expect(
      sut.execute({ id: page.id.value, isActive: true }),
    ).rejects.toThrow(new BadRequestError(PageErrorCodeApp.PAGE_CONTENT_EMPTY));
    expect(pageRepository.update).not.toHaveBeenCalled();
  });

  it('should activate a page whose content has already been edited', async () => {
    const page = makePage();
    pageRepository.findById.mockResolvedValue(page);
    pageContentService.findByContentId.mockResolvedValue({
      pages: [{ name: 'Sobre nós' }],
    });

    await sut.execute({ id: page.id.value, isActive: true });

    expect(page.isActive).toBe(true);
    expect(pageRepository.update).toHaveBeenCalledWith(page);
  });

  it('should deactivate a page regardless of its content', async () => {
    const page = makePage();
    pageRepository.findById.mockResolvedValue(page);

    await sut.execute({ id: page.id.value, isActive: false });

    expect(page.isActive).toBe(false);
    expect(pageContentService.findByContentId).not.toHaveBeenCalled();
    expect(pageRepository.update).toHaveBeenCalledWith(page);
  });
});
