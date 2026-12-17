import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, DirectionalLight, Mesh, MeshBasicMaterial, SpotLight } from 'three';
import { buildLighting } from '../src/model/lighting.ts';
import { artificialPower, readSun } from '../src/model/solar.ts';
import { collectSolarBarriers, measureSun } from '../src/model/solar-exposure.ts';

test('el sol de La Serena gira durante el día y respeta la hora oficial chilena', () => {
  const date = '2026-12-21';
  const morning = readSun({ date, time: '09:30' });
  const evening = readSun({ date, time: '18:00' });
  const summer = readSun({ date, time: '13:40' });
  const winter = readSun({ date: '2026-06-21', time: '13:40' });
  assert.equal(morning.offset, '-03:00');
  assert.equal(winter.offset, '-04:00');
  assert.ok(morning.direction[0] > .5 && evening.direction[0] < -.5);
  assert.ok(summer.altitude - winter.altitude > 34);
  assert.ok(Math.abs(Math.hypot(...morning.direction) - 1) < .00001);
  assert.equal(artificialPower(readSun({ date, time: '00:05' }).altitude), 1);
});

test('la cubierta cubre una localidad sin bloquear la incidencia en la siguiente', () => {
  const slab = new Mesh(new BoxGeometry(3, .25, 3), new MeshBasicMaterial());
  slab.castShadow = true;
  slab.position.set(-40, 10, 2);
  slab.updateMatrixWorld();
  const sun = { ...readSun({ date: '2026-12-21', time: '13:40' }), direction: [0, 1, 0] as [number, number, number] };
  const solids = collectSolarBarriers([slab]);
  assert.equal(measureSun([-40, 4.5, 2], sun, solids), 'Sombra del recinto');
  assert.match(measureSun([-40, 4.5, -2.4], sun, solids), /^Sol directo/);
  assert.equal(measureSun([-40, 4.5, 2], { ...sun, altitude: -5 }, solids), 'Sol bajo el horizonte');
  slab.geometry.dispose(); slab.material.dispose();
});

test('los proyectores cubren ambos fondos, también en el perfil móvil', () => {
  for (const detailed of [false, true]) {
    const lights = buildLighting(detailed);
    lights.setMode('night');
    const projectors = lights.group.children.filter(item => item instanceof SpotLight);
    const directionals = lights.group.children.filter(item => item instanceof DirectionalLight);
    assert.equal(projectors.length, 6);
    assert.equal(projectors.filter(spot => spot.castShadow).length, 2);
    assert.ok(projectors.every(spot => spot.intensity > 0 && Math.abs(spot.target.position.z - spot.position.z) <= 12));
    assert.equal(directionals[0].castShadow, true);
    assert.equal(directionals[0].visible, false);
    lights.setMode('day');
    assert.ok(projectors.every(spot => !spot.visible));
    assert.equal(directionals[0].visible, true);
  }
});
