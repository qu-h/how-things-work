export const colors = {
  grille: '#dfe5e8', blades: '#3f9fe0', housing: '#75675f', cover: '#e9dfc9', stand: '#e9dfc9',
  stator: '#46525c', main: '#f0801a', auxiliary: '#12a594', capacitor: '#7455d9', switch: '#e5484d',
  wires: '#f5c518', rotor: '#aab4bb', field: '#e5484d',
  worm: '#18a5d8', wheel: '#b44fd3', clutch: '#f59a16', gear: '#27a566', link: '#f3f6f7', air: '#2d9be0',
} as const;
export type PartId = keyof typeof colors;

type Text = { vi: string; en: string };
export const parts: Record<Exclude<PartId, 'air'>, { name: Text; role: Text }> = {
  grille: { name: { vi: 'Lồng quạt', en: 'Grille' }, role: {
    vi: 'Chắn không cho tay chạm vào cánh đang quay, nhưng vẫn để gió đi qua.',
    en: 'Keeps fingers away from the spinning blades while letting air through.' } },
  blades: { name: { vi: 'Cánh quạt', en: 'Blades' }, role: {
    vi: 'Mặt cánh nghiêng gạt không khí từ phía sau ra phía trước.',
    en: 'Their tilted faces sweep air from the back to the front.' } },
  housing: { name: { vi: 'Vỏ động cơ', en: 'Motor housing' }, role: {
    vi: 'Giữ stato và hai ổ trục thẳng hàng. Các khe hở giúp cuộn dây thoát nhiệt.',
    en: 'Holds the stator and both bearings in line. Its slots let the windings cool.' } },
  cover: { name: { vi: 'Nắp sau', en: 'Rear cover' }, role: {
    vi: 'Che động cơ và hộp số lắc. Núm trên nắp dùng để bật hoặc tắt lắc.',
    en: 'Covers the motor and the oscillation gears. The knob on top engages the swing.' } },
  stand: { name: { vi: 'Thân và đế', en: 'Stand' }, role: {
    vi: 'Đỡ đầu quạt trên một chốt xoay và giữ quạt không đổ.',
    en: 'Carries the head on a pivot and keeps the fan from tipping.' } },
  switch: { name: { vi: 'Công tắc số', en: 'Speed switch' }, role: {
    vi: 'Số 0 ngắt mạch. Số 1, 2, 3 nối nguồn vào các điểm khác nhau của cuộn dây: số càng lớn, từ trường càng mạnh và cánh quay càng nhanh. Bấm các nút trên đế để thử.',
    en: 'Button 0 breaks the circuit. Buttons 1, 2 and 3 connect the supply to different points on the winding: the higher the number, the stronger the field and the faster the blades. Press the buttons on the base to try it.' } },
  capacitor: { name: { vi: 'Tụ điện', en: 'Capacitor' }, role: {
    vi: 'Làm dòng điện trong cuộn phụ sớm pha một phần tư chu kỳ so với cuộn chính.',
    en: 'Makes the auxiliary current lead the main current by a quarter cycle.' } },
  wires: { name: { vi: 'Dây điện', en: 'Wiring' }, role: {
    vi: 'Các hạt vàng dao động tại chỗ vì đây là dòng xoay chiều. Chúng không chạy một mạch từ phích cắm tới động cơ.',
    en: 'The yellow charges swing back and forth because the current alternates. They do not stream from plug to motor.' } },
  main: { name: { vi: 'Cuộn chính', en: 'Main winding' }, role: {
    vi: 'Dây đồng tráng men quấn quanh răng stato, nối thẳng với nguồn. Khi có điện, bốn cuộn thành bốn nam châm điện có cực đảo chiều theo dòng xoay chiều. Cuộn sáng lên khi dòng điện mạnh.',
    en: 'Enamelled copper wire wound around the stator teeth and connected straight to the supply. The four coils become electromagnets whose poles flip with the alternating current. A coil glows when its current is strong.' } },
  auxiliary: { name: { vi: 'Cuộn phụ', en: 'Auxiliary winding' }, role: {
    vi: 'Bốn cuộn dây nối với nguồn qua tụ điện, đặt xen giữa các cuộn chính. Chúng mạnh nhất khi cuộn chính yếu nhất, nhờ đó từ trường quay được và rôto tự khởi động.',
    en: 'Four coils fed through the capacitor and placed between the main coils. They peak when the main coils fade, which makes the field rotate and lets the rotor start by itself.' } },
  stator: { name: { vi: 'Stato', en: 'Stator' }, role: {
    vi: 'Lõi thép đứng yên, dẫn từ trường của các cuộn dây tới sát rôto.',
    en: 'The fixed steel core that guides the coils’ field to the rotor.' } },
  field: { name: { vi: 'Từ trường quay', en: 'Rotating field' }, role: {
    vi: 'Cực bắc màu đỏ, cực nam màu xanh. Từ trường quay nhanh hơn rôto một chút nên luôn kéo rôto theo.',
    en: 'North poles are red, south poles blue. The field turns slightly faster than the rotor and keeps pulling it along.' } },
  rotor: { name: { vi: 'Rôto và trục', en: 'Rotor and shaft' }, role: {
    vi: 'Từ trường quét qua sinh ra dòng điện trong các thanh nhôm. Dòng này bị từ trường đẩy, làm trục quay.',
    en: 'The sweeping field induces currents in the aluminium bars. The field pushes on them and turns the shaft.' } },
  worm: { name: { vi: 'Trục vít', en: 'Worm' }, role: {
    vi: 'Gắn ở đuôi trục động cơ. Mỗi vòng chỉ đẩy bánh vít đi một răng.',
    en: 'Sits on the tail of the motor shaft. Each turn moves the worm wheel by one tooth.' } },
  wheel: { name: { vi: 'Bánh vít', en: 'Worm wheel' }, role: {
    vi: 'Có 24 răng, quay chậm hơn trục động cơ 24 lần và quay quanh trục đứng.',
    en: 'With 24 teeth it turns 24 times slower than the motor, about a vertical axis.' } },
  clutch: { name: { vi: 'Chốt lắc', en: 'Swing clutch' }, role: {
    vi: 'Ấn núm xuống thì chốt ăn khớp với bánh vít và quạt lắc. Kéo lên thì bánh vít quay không. Bấm vào núm để thử.',
    en: 'Pushed down, it locks to the worm wheel and the fan swings. Pulled up, the wheel spins freely. Click the knob to try it.' } },
  gear: { name: { vi: 'Bánh răng giảm tốc', en: 'Reduction gear' }, role: {
    vi: 'Có 30 răng, do bánh 10 răng trên chốt lắc kéo, nên chậm thêm 3 lần.',
    en: 'Its 30 teeth are driven by the clutch’s 10-tooth pinion, slowing the motion 3 times more.' } },
  link: { name: { vi: 'Tay quay và thanh nối', en: 'Crank and link' }, role: {
    vi: 'Một đầu thanh nối gắn vào cổ quạt đứng yên. Tay quay đẩy rồi kéo, nên cả đầu quạt lắc qua lại.',
    en: 'One end of the link is fixed to the neck. As the crank pushes and pulls, the whole head swings.' } },
};
export type ListedPart = keyof typeof parts;

export const focuses = ['overview', 'exploded', 'circuit', 'motor', 'gears'] as const;
export type Focus = typeof focuses[number];

type View = {
  label: Text; parts: readonly ListedPart[]; slowdown: number; explode?: boolean; facing?: boolean;
  camera: { center: readonly [number, number, number]; yaw: number; pitch: number; distance: number };
  /** Opacity of parts that are not fully solid in this view. */
  fade: Partial<Record<PartId, number>>;
};
export const views: Record<Focus, View> = {
  overview: {
    label: { vi: 'Toàn cảnh', en: 'Whole fan' }, slowdown: 8,
    parts: ['grille', 'blades', 'housing', 'cover', 'stand', 'switch'],
    camera: { center: [0, -6, 0], yaw: 0.75, pitch: 0.12, distance: 100 },
    fade: { field: 0 },
  },
  exploded: {
    label: { vi: 'Tách rời', en: 'Exploded' }, slowdown: 8, explode: true, facing: true,
    parts: ['grille', 'blades', 'housing', 'rotor', 'stator', 'main', 'auxiliary', 'worm', 'wheel', 'clutch', 'gear', 'cover',
      'switch', 'capacitor'],
    camera: { center: [0, -4, -2], yaw: 1.1, pitch: 0.22, distance: 130 },
    fade: { field: 0, air: 0, wires: 0, stand: 0.2, link: 0 },
  },
  circuit: {
    label: { vi: 'Mạch điện', en: 'Circuit' }, slowdown: 100,
    parts: ['wires', 'switch', 'capacitor', 'main', 'auxiliary'],
    camera: { center: [-1.5, -11, 0], yaw: 0.4, pitch: 0.22, distance: 76 },
    fade: { field: 0, air: 0, grille: 0.07, blades: 0.07, housing: 0.08, cover: 0.06, stand: 0.16, stator: 0.4,
      rotor: 0.3, worm: 0.12, wheel: 0.12, clutch: 0.12, gear: 0.12, link: 0.12 },
  },
  motor: {
    label: { vi: 'Động cơ', en: 'Motor' }, slowdown: 100, facing: true,
    parts: ['main', 'auxiliary', 'stator', 'field', 'rotor'],
    camera: { center: [0, 0, 0], yaw: 0.42, pitch: 0.2, distance: 27 },
    fade: { air: 0, grille: 0, blades: 0, housing: 0, cover: 0, stand: 0.15, wires: 0,
      wheel: 0.15, clutch: 0.15, gear: 0.15, link: 0 },
  },
  gears: {
    label: { vi: 'Bộ lắc', en: 'Swing gears' }, slowdown: 8,
    parts: ['worm', 'wheel', 'clutch', 'gear', 'link'],
    camera: { center: [-1, -0.2, -5.5], yaw: 2.8, pitch: 0.55, distance: 46 },
    fade: { field: 0, air: 0, cover: 0, blades: 0, grille: 0.15, wires: 0 },
  },
};

export const stepFocus: Record<string, Focus> = {
  overview: 'overview', parts: 'exploded', circuit: 'circuit', field: 'motor', swing: 'gears',
};

/** How solid a part looks, given the view and the part the learner picked. */
export function opacity(part: PartId, focus: Focus, picked: PartId | null) {
  const level = views[focus].fade[part] ?? 1;
  if (!picked) return level;
  return part === picked ? 1 : Math.min(level, 0.16);
}
