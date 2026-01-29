import * as THREE from 'three';

export type CarBuild = {
  root: THREE.Object3D;
  meshes: THREE.Mesh[];
  groups: Record<string, THREE.Object3D>;
};

function mat(color: number) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.2 });
  m.envMapIntensity = 1.1;
  return m;
}

function tag(obj: THREE.Object3D, id: string) {
  obj.userData.partId = id;
  obj.name = id;
  return obj;
}

function taggedMesh(geom: THREE.BufferGeometry, material: THREE.Material, id: string) {
  const mesh = new THREE.Mesh(geom, material);
  tag(mesh, id);
  return mesh;
}

export function createF1Car(): CarBuild {
  const root = new THREE.Object3D();
  const meshes: THREE.Mesh[] = [];
  const groups: Record<string, THREE.Object3D> = {};

  function addGroup(id: string) {
    const g = tag(new THREE.Object3D(), id);
    root.add(g);
    groups[id] = g;
    return g;
  }

  // Dimensions (scene units)
  const L = 64; // overall length
  const W = 18; // max width
  const H = 10; // max height

  // Materials
  const carbon = mat(0x141a2b);
  const white = mat(0xf2f5ff);
  const red = mat(0xff4d6d);
  const neon = mat(0x47ff9a);
  const metal = mat(0x8aa2ff);
  const rubber = new THREE.MeshStandardMaterial({ color: 0x101319, roughness: 0.95, metalness: 0.02 });

  // -----------------
  // Chassis / monocoque
  // -----------------
  {
    const g = addGroup('chassis');

    // main tub
    const tub = taggedMesh(new THREE.BoxGeometry(30, 4.5, 10), carbon, 'chassis');
    tub.position.set(0, 3.2, 0);
    g.add(tub); meshes.push(tub);

    // front keel
    const keel = taggedMesh(new THREE.BoxGeometry(12, 2.0, 6), carbon, 'chassis');
    keel.position.set(18, 2.2, 0);
    g.add(keel); meshes.push(keel);

    // rear bulkhead / engine mount
    const rear = taggedMesh(new THREE.BoxGeometry(10, 5.2, 10), carbon, 'chassis');
    rear.position.set(-18, 3.0, 0);
    g.add(rear); meshes.push(rear);

    // floor spine
    const plank = taggedMesh(new THREE.BoxGeometry(L * 0.78, 0.6, 8.5), carbon, 'floor');
    plank.position.set(-4, 0.6, 0);
    root.add(plank); meshes.push(plank);
  }

  // -----------------
  // Cockpit + halo
  // -----------------
  {
    const cockpit = addGroup('cockpit');
    const seat = taggedMesh(new THREE.CylinderGeometry(3.2, 3.6, 3.2, 28, 1), red, 'cockpit');
    seat.rotation.z = Math.PI / 2;
    seat.position.set(6, 4.2, 0);
    cockpit.add(seat); meshes.push(seat);

    const dash = taggedMesh(new THREE.BoxGeometry(3.0, 1.2, 5.5), carbon, 'cockpit');
    dash.position.set(11.5, 4.6, 0);
    cockpit.add(dash); meshes.push(dash);

    const halo = addGroup('halo');
    const ring = taggedMesh(new THREE.TorusGeometry(4.3, 0.22, 12, 56), metal, 'halo');
    ring.rotation.x = Math.PI / 2;
    ring.position.set(7, 6.2, 0);
    halo.add(ring); meshes.push(ring);

    const pillar = taggedMesh(new THREE.CylinderGeometry(0.18, 0.18, 3.4, 16, 1), metal, 'halo');
    pillar.position.set(11.3, 5.4, 0);
    halo.add(pillar); meshes.push(pillar);
  }

  // -----------------
  // Nose + front wing
  // -----------------
  {
    const nose = addGroup('nose');
    const noseGeom = new THREE.CapsuleGeometry(1.8, 18, 10, 20);
    const noseMesh = taggedMesh(noseGeom, white, 'nose');
    noseMesh.rotation.z = Math.PI / 2;
    noseMesh.position.set(28, 2.6, 0);
    nose.add(noseMesh); meshes.push(noseMesh);

    const fw = addGroup('front_wing');
    // main plane
    const main = taggedMesh(new THREE.BoxGeometry(10, 0.6, 26), white, 'front_wing');
    main.position.set(34, 1.2, 0);
    fw.add(main); meshes.push(main);

    // flaps (stacked)
    for (let i = 0; i < 3; i++) {
      const flap = taggedMesh(new THREE.BoxGeometry(8.2, 0.28, 23), i === 0 ? red : white, 'front_wing');
      flap.position.set(34.2 - i * 0.4, 1.7 + i * 0.35, 0);
      flap.rotation.z = -0.05 * i;
      fw.add(flap); meshes.push(flap);
    }

    // endplates
    for (const s of [-1, 1]) {
      const ep = taggedMesh(new THREE.BoxGeometry(0.5, 3.6, 8.5), carbon, 'front_wing');
      ep.position.set(34.8, 2.1, s * 12.4);
      fw.add(ep); meshes.push(ep);
    }
  }

  // -----------------
  // Wheels + brakes
  // -----------------
  {
    const wheels = addGroup('wheels');
    const brakes = addGroup('brakes');

    const wheelR = 3.8;
    const tireW = 2.8;
    const rimR = 2.3;

    const tireGeom = new THREE.CylinderGeometry(wheelR, wheelR, tireW, 28, 1);
    const rimGeom = new THREE.CylinderGeometry(rimR, rimR, tireW * 0.86, 24, 1);

    const axleZ = 9.6;

    const wheelPositions: Array<[number, number]> = [
      [24, axleZ],
      [24, -axleZ],
      [-20, axleZ],
      [-20, -axleZ]
    ];

    for (const [x, z] of wheelPositions) {
      const tire = taggedMesh(tireGeom, rubber, 'wheels');
      tire.rotation.x = Math.PI / 2;
      tire.position.set(x, wheelR, z);
      wheels.add(tire); meshes.push(tire);

      const rim = taggedMesh(rimGeom, metal, 'wheels');
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, wheelR, z);
      wheels.add(rim); meshes.push(rim);

      // brake disc
      const disc = taggedMesh(new THREE.CylinderGeometry(1.6, 1.6, 0.35, 20, 1), neon, 'brakes');
      disc.rotation.x = Math.PI / 2;
      disc.position.set(x, wheelR, z + Math.sign(z) * (tireW * 0.36));
      brakes.add(disc); meshes.push(disc);

      // caliper
      const cal = taggedMesh(new THREE.BoxGeometry(0.8, 0.9, 0.8), red, 'brakes');
      cal.position.set(x + 0.9, wheelR + 0.4, z + Math.sign(z) * (tireW * 0.55));
      brakes.add(cal); meshes.push(cal);
    }
  }

  // -----------------
  // Suspension (wishbones)
  // -----------------
  {
    const front = addGroup('front_suspension');
    const rear = addGroup('rear_suspension');

    const rodMat = metal;
    const rodGeom = new THREE.CylinderGeometry(0.16, 0.16, 12, 14, 1);

    function rod(x: number, y: number, z: number, len: number, id: string, rotY: number) {
      const r = taggedMesh(new THREE.CylinderGeometry(0.16, 0.16, len, 14, 1), rodMat, id);
      r.rotation.z = Math.PI / 2;
      r.rotation.y = rotY;
      r.position.set(x, y, z);
      return r;
    }

    // front upper/lower wishbones each side
    for (const s of [-1, 1]) {
      const xWheel = 24;
      front.add(rod(18, 3.8, s * 6.2, 12, 'front_suspension', s * 0.2)); meshes.push(front.children.at(-1) as THREE.Mesh);
      front.add(rod(18, 2.0, s * 6.8, 12, 'front_suspension', s * 0.25)); meshes.push(front.children.at(-1) as THREE.Mesh);

      // pushrod
      const pr = taggedMesh(new THREE.CylinderGeometry(0.14, 0.14, 7.5, 12, 1), rodMat, 'front_suspension');
      pr.rotation.z = Math.PI / 2;
      pr.rotation.y = s * 0.25;
      pr.rotation.x = -0.55;
      pr.position.set(xWheel - 3.6, 4.2, s * 7.4);
      front.add(pr); meshes.push(pr);
    }

    // rear links
    for (const s of [-1, 1]) {
      const xWheel = -20;
      rear.add(rod(-14, 3.6, s * 6.2, 12, 'rear_suspension', -s * 0.15)); meshes.push(rear.children.at(-1) as THREE.Mesh);
      rear.add(rod(-14, 2.0, s * 6.8, 12, 'rear_suspension', -s * 0.2)); meshes.push(rear.children.at(-1) as THREE.Mesh);

      const pr = taggedMesh(new THREE.CylinderGeometry(0.14, 0.14, 7.2, 12, 1), rodMat, 'rear_suspension');
      pr.rotation.z = Math.PI / 2;
      pr.rotation.y = -s * 0.2;
      pr.rotation.x = -0.45;
      pr.position.set(xWheel + 3.2, 4.0, s * 7.2);
      rear.add(pr); meshes.push(pr);
    }
  }

  // -----------------
  // Sidepods + radiators
  // -----------------
  {
    const sp = addGroup('sidepods');
    const rad = addGroup('radiators');

    for (const s of [-1, 1]) {
      const pod = taggedMesh(new THREE.BoxGeometry(18, 3.2, 5.4), white, 'sidepods');
      pod.position.set(-2, 3.0, s * 6.6);
      sp.add(pod); meshes.push(pod);

      const inlet = taggedMesh(new THREE.BoxGeometry(2.0, 2.0, 4.6), carbon, 'sidepods');
      inlet.position.set(6.5, 3.4, s * 6.6);
      sp.add(inlet); meshes.push(inlet);

      const radiator = taggedMesh(new THREE.BoxGeometry(5.6, 2.2, 0.9), neon, 'radiators');
      radiator.position.set(-2.5, 3.3, s * 6.6);
      radiator.rotation.y = s * 0.35;
      rad.add(radiator); meshes.push(radiator);
    }
  }

  // -----------------
  // Engine cover + airbox + power unit + gearbox
  // -----------------
  {
    const cover = addGroup('engine_cover');
    const airbox = addGroup('airbox');
    const pu = addGroup('power_unit');
    const gb = addGroup('gearbox');

    // engine cover
    const coverMesh = taggedMesh(new THREE.BoxGeometry(22, 4.2, 8.5), red, 'engine_cover');
    coverMesh.position.set(-18, 5.2, 0);
    cover.add(coverMesh); meshes.push(coverMesh);

    // shark fin
    const fin = taggedMesh(new THREE.BoxGeometry(10, 4.2, 0.35), white, 'engine_cover');
    fin.position.set(-18, 7.2, 0);
    cover.add(fin); meshes.push(fin);

    // airbox
    const intake = taggedMesh(new THREE.CylinderGeometry(1.5, 1.9, 2.6, 24, 1), carbon, 'airbox');
    intake.position.set(-2, 7.0, 0);
    airbox.add(intake); meshes.push(intake);

    // power unit (concept)
    const ice = taggedMesh(new THREE.BoxGeometry(8.0, 3.0, 6.0), carbon, 'power_unit');
    ice.position.set(-18, 3.4, 0);
    pu.add(ice); meshes.push(ice);

    const ers = taggedMesh(new THREE.BoxGeometry(4.0, 2.2, 4.0), neon, 'power_unit');
    ers.position.set(-14, 3.2, 0);
    pu.add(ers); meshes.push(ers);

    // gearbox
    const gbox = taggedMesh(new THREE.BoxGeometry(8.0, 3.0, 6.0), metal, 'gearbox');
    gbox.position.set(-30, 3.2, 0);
    gb.add(gbox); meshes.push(gbox);
  }

  // -----------------
  // Rear wing + diffuser
  // -----------------
  {
    const rw = addGroup('rear_wing');

    // main plane
    const plane = taggedMesh(new THREE.BoxGeometry(3.0, 0.7, 22), white, 'rear_wing');
    plane.position.set(-40, 8.0, 0);
    rw.add(plane); meshes.push(plane);

    // upper flap
    const flap = taggedMesh(new THREE.BoxGeometry(2.6, 0.35, 20), red, 'rear_wing');
    flap.position.set(-40.6, 8.8, 0);
    flap.rotation.z = 0.2;
    rw.add(flap); meshes.push(flap);

    // endplates
    for (const s of [-1, 1]) {
      const ep = taggedMesh(new THREE.BoxGeometry(0.45, 5.5, 6.5), carbon, 'rear_wing');
      ep.position.set(-40, 7.2, s * 9.8);
      rw.add(ep); meshes.push(ep);
    }

    // rear wing pylons
    for (const s of [-1, 1]) {
      const p = taggedMesh(new THREE.BoxGeometry(0.6, 5.5, 1.0), metal, 'rear_wing');
      p.position.set(-36.5, 6.0, s * 1.2);
      rw.add(p); meshes.push(p);
    }

    // diffuser
    const diff = taggedMesh(new THREE.BoxGeometry(10, 2.4, 10), carbon, 'diffuser');
    diff.position.set(-41.5, 1.2, 0);
    diff.rotation.z = -0.22;
    root.add(diff); meshes.push(diff);
  }

  // Additional floor detail (venturi-ish strakes)
  {
    const g = tag(new THREE.Object3D(), 'floor');
    root.add(g);

    for (let i = 0; i < 6; i++) {
      const s = i % 2 === 0 ? 1 : -1;
      const strake = taggedMesh(new THREE.BoxGeometry(18, 0.35, 0.35), carbon, 'floor');
      strake.position.set(-10, 0.9, s * (2.2 + i * 0.55));
      g.add(strake); meshes.push(strake);
    }
  }

  // Slight yaw for composition
  root.rotation.y = 0.55;

  return { root, meshes, groups };
}
