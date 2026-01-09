describe('EstablishmentTypeOrmRepository integration tests', () => {
  it('', () => {});
});
// describe('EstablishmentTypeOrmRepository integration tests', () => {
//   let sut: EstablishmentTypeOrmRepository;
//   let establishmentRepository: Repository<EstablishmentSchema>;
//   let fontRepository: Repository<FontSchema>;
//   let cityRepository: Repository<CitySchema>;
//   let stateRepository: Repository<StateSchema>;
//   let planRepository: Repository<PlanSchema>;
//   let testingModule: TestingModule;

//   beforeAll(async () => {
//     const { repositories, module } = await setupTesting({
//       module: {
//         schemas: [
//           EstablishmentSchema,
//           FontSchema,
//           CitySchema,
//           StateSchema,
//           PlanSchema,
//         ],
//       },
//     });

//     testingModule = module;
//     establishmentRepository = repositories[0];
//     fontRepository = repositories[1];
//     cityRepository = repositories[2];
//     stateRepository = repositories[3];
//     planRepository = repositories[4];
//   });

//   beforeEach(async () => {
//     sut = new EstablishmentTypeOrmRepository(
//       establishmentRepository,
//       fontRepository,
//     );

//     await establishmentRepository.deleteAll();
//     await fontRepository.deleteAll();
//   });

//   afterAll(async () => {
//     await testingModule.close();
//   });

//   describe('create', () => {
//     it('should create a establishment', async () => {
//       const state = await stateRepository.save(StateSchemaDataBuilder());
//       const city = await cityRepository.save(CitySchemaDataBuilder({ state }));
//       const plan = await planRepository.save(PlanSchemaDataBuilder());

//       const establishmentId = crypto.randomUUID();

//       const aggregate = EstablishmentDataBuilder({
//         id: establishmentId,
//         slug: new Slug('test-slug'),
//         theme: ThemeDataBuilder(),
//       });

//       await sut.create(aggregate);

//       const saved = await establishmentRepository.findOne({
//         where: { id: establishmentId },
//         relations: ['theme', 'theme.font'],
//       });

//       expect(saved).toBeDefined();
//       expect(saved!.slug).toBe('test-slug');
//       expect(saved!.theme).toBeDefined();
//       expect(saved!.theme.font).toBeDefined();
//       expect(saved!.theme.font.name).toBe(font.name);
//     });

//     it('should throw when font is not found', async () => {
//       const aggregate = EstablishmentDataBuilder();

//       await expect(sut.create(aggregate)).rejects.toThrow(
//         new FontNotFoundError(aggregate.theme.font.name),
//       );
//     });
//   });
// });
