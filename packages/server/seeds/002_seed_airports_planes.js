export async function seed(knex) {
  // Briši vse najprej v pravilnem vrstnem redu
  await knex('reservations').del();
  await knex('planes').del();
  await knex('airports').del();

  // Dodaj manjša letališča (pretežno Slovenija)
  const airports = await knex('airports')
    .insert([
      { name: 'Letališče Lesce', location: 'Slovenia' },
      { name: 'Letališče Celje', location: 'Slovenia' },
      { name: 'Letališče Maribor', location: 'Slovenia' },
      { name: 'Letališče Portorož', location: 'Slovenia' },
      { name: 'Letališče Murska Sobota', location: 'Slovenia' },
      { name: 'Graz Airport', location: 'Austria' },
      { name: 'LJUBLJANA JOŽE PUČNIK', location: 'Slvoenia' },
      { name: 'Zeltweg Air Base', location: 'Austria' },
      { name: 'Rijeka Airport', location: 'Croatia' }
    ])
    .returning(['id', 'name']);

  // Jadralna letala (gliders) povezana z letališči
  const gliders = [
    { model: 'Schleicher ASK 21', capacity: 2 },
    { model: 'SZD-50 Puchacz', capacity: 2 },
    { model: 'Let L-13 Blaník', capacity: 2 },
    { model: 'DG Flugzeugbau DG-1000', capacity: 2 },
    { model: 'Grob G103 Twin Astir', capacity: 2 },
    { model: 'Nimbus-4', capacity: 1 },
    { model: 'ASW 28', capacity: 1 },
    { model: 'Mini Nimbus B', capacity: 1 }
  ];

  // Naključno pripni jadralna letala na letališča
  const planeInserts = gliders.map((glider, idx) => {
    const airport = airports[idx % airports.length];
    return {
      model: glider.model,
      capacity: glider.capacity,
      airport_id: airport.id
    };
  });

  await knex('planes').insert(planeInserts);
}
