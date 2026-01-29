export type PartSpec = {
  id: string;
  name: string;
  desc: string[];
};

export const PARTS: PartSpec[] = [
  { id: 'chassis', name: 'Monocoque / Chassis', desc: [
    'Carbon-fiber safety cell that forms the main structure of the car.',
    'Everything mounts to it: suspension, engine, gearbox, and aero bodywork.'
  ]},
  { id: 'cockpit', name: 'Cockpit', desc: [
    'Driver seating area with controls and steering wheel (simplified).',
    'Designed for safety, ergonomics, and rapid exit.'
  ]},
  { id: 'halo', name: 'Halo', desc: [
    'Titanium safety device protecting the driver’s head.',
    'Integrated into the chassis; mandatory in modern F1.'
  ]},
  { id: 'nose', name: 'Nose', desc: [
    'Front structural element that also shapes airflow to the floor and wings.'
  ]},
  { id: 'front_wing', name: 'Front Wing (main plane + flaps)', desc: [
    'Generates front downforce and conditions airflow around the front wheels.',
    'Adjustable elements help balance the car.'
  ]},
  { id: 'front_suspension', name: 'Front Suspension (wishbones)', desc: [
    'Controls wheel motion and maintains tire contact and aero platform.',
    'Geometry is critical for tire behavior and airflow.'
  ]},
  { id: 'rear_suspension', name: 'Rear Suspension', desc: [
    'Manages traction and stability; also supports rear aero platform.'
  ]},
  { id: 'wheels', name: 'Wheels & Tires', desc: [
    'Tires dominate lap time; grip and temperature window are key.',
    'This model shows simplified slick tires.'
  ]},
  { id: 'brakes', name: 'Brakes (discs/calipers)', desc: [
    'Carbon brake discs and calipers convert speed into heat.',
    'Cooling and brake balance are important.'
  ]},
  { id: 'floor', name: 'Floor / Underbody', desc: [
    'Primary downforce generator in ground-effect era.',
    'Venturi tunnels accelerate airflow under the car.'
  ]},
  { id: 'diffuser', name: 'Diffuser', desc: [
    'Expands underbody airflow at the rear to create low pressure / downforce.',
    'Works with floor and rear wing.'
  ]},
  { id: 'sidepods', name: 'Sidepods', desc: [
    'Houses cooling inlets and guides airflow toward the rear.',
    'Shape is a major aero performance lever.'
  ]},
  { id: 'radiators', name: 'Radiators / Cooling (concept)', desc: [
    'Heat exchangers to cool engine, ERS, and hydraulics.',
    'Cooling demand affects aero packaging.'
  ]},
  { id: 'engine_cover', name: 'Engine Cover', desc: [
    'Bodywork over the power unit; includes the “shark fin” on many cars.'
  ]},
  { id: 'airbox', name: 'Airbox / Intake', desc: [
    'Inlet above the driver feeding air to the engine and/or cooling systems.'
  ]},
  { id: 'power_unit', name: 'Power Unit (engine + ERS)', desc: [
    'Hybrid power unit (simplified) producing propulsion.',
    'Includes ICE + turbo + MGU-K/MGU-H in modern F1.'
  ]},
  { id: 'gearbox', name: 'Gearbox', desc: [
    'Transfers power to the rear wheels; also acts as a structural element.'
  ]},
  { id: 'rear_wing', name: 'Rear Wing', desc: [
    'Generates rear downforce; drag trade-off is crucial.',
    'Often includes DRS (not modeled).'
  ]}
];

export const PARTS_BY_ID = new Map(PARTS.map(p => [p.id, p] as const));
