import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { PageContentSanitizer } from '@/core/personalization/page/application/services/page-content-sanitizer.service';
import { PageContentService } from '@/core/personalization/page/application/services/page-content.service';
import { UpdatePageUseCase } from '@/core/personalization/page/application/usecases/update/update-page.usecase';
import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { PageRepository } from '@/core/personalization/page/domain/repositories/page.repository';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('UpdatePageUseCase unit tests', () => {
  let sut: UpdatePageUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let pageRepository: jest.Mocked<PageRepository>;
  let pageContentService: jest.Mocked<PageContentService>;
  let pageContentSanitizer: jest.Mocked<PageContentSanitizer>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let assertEditLockService: jest.Mocked<AssertEditLockService>;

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
      update: jest.fn(),
      existsBySlugAndEstablishmentId: jest.fn().mockResolvedValue(false),
    } as unknown as jest.Mocked<PageRepository>;

    pageContentService = {
      findByContentId: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      findMainInfos: jest
        .fn()
        .mockReturnValue({ name: 'Sobre nós', title: 'Sobre nós' }),
    } as unknown as jest.Mocked<PageContentService>;

    pageContentSanitizer = {
      sanitize: jest.fn(),
    } as unknown as jest.Mocked<PageContentSanitizer>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCollaborator()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    assertEditLockService = {
      assertHeld: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<AssertEditLockService>;

    sut = new UpdatePageUseCase(
      uow,
      pageRepository,
      pageContentService,
      pageContentSanitizer,
      loggedUserService,
      assertEditLockService,
    );
  });

  it('should persist the sanitized content instead of the raw input', async () => {
    const page = makePage();
    const rawContent = { pages: [{ name: 'raw' }] };
    const sanitizedContent = { pages: [{ name: 'sanitized' }] };
    pageRepository.findById.mockResolvedValue(page);
    pageContentSanitizer.sanitize.mockReturnValue(sanitizedContent);

    await sut.execute({ id: page.id.value, content: rawContent });

    expect(pageContentSanitizer.sanitize).toHaveBeenCalledWith(rawContent);
    expect(pageContentService.findMainInfos).toHaveBeenCalledWith(
      sanitizedContent,
    );
    expect(pageContentService.update).toHaveBeenCalledWith(
      page.contentId,
      sanitizedContent,
    );
  });
});
