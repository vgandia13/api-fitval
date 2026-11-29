import { TrainerRow, toTrainer } from './trainer';

describe('toTrainer', () => {
  it('junta las filas de un monitor (una por especialidad) en un solo monitor', () => {
    const rows: TrainerRow[] = [
      {
        id: 1,
        name: 'Carla Navarro',
        email: 'carla@gym.com',
        photo_url: '/uploads/carla.png',
        specialty: 'Ciclo indoor',
      },
      {
        id: 1,
        name: 'Carla Navarro',
        email: 'carla@gym.com',
        photo_url: '/uploads/carla.png',
        specialty: 'Fuerza',
      },
    ];

    const trainer = toTrainer(rows);

    expect(trainer).toEqual({
      id: 1,
      name: 'Carla Navarro',
      email: 'carla@gym.com',
      photoUrl: '/uploads/carla.png',
      specialties: ['Ciclo indoor', 'Fuerza'],
    });
  });

  it('un monitor sin foto tiene photoUrl null', () => {
    const trainer = toTrainer([
      {
        id: 2,
        name: 'Javier Ortega',
        email: 'javier@gym.com',
        photo_url: null,
        specialty: 'Yoga',
      },
    ]);

    expect(trainer.photoUrl).toBeNull();
  });
});
