// Display groups follow the stable P numbers. Zero is the original E13–E22
// selection. This metadata is independent of the Three.js model imports.
export const topics = [
  ['首批精选', 'Starter collection'],
  ['门窗与家具', 'Doors and furniture'],
  ['文具与随身用品', 'Desk and carry'],
  ['厨房与家电', 'Appliances'],
  ['镜头与显示', 'Optics and displays'],
  ['办公与数码设备', 'Office and electronics'],
  ['自行车与个人出行', 'Cycling and mobility'],
  ['汽车底盘与车身', 'Chassis and body'],
  ['动力总成与传动', 'Powertrains'],
  ['机器人与柔性执行器', 'Robotics'],
  ['工作台与电动工具', 'Workshop tools'],
  ['精密传动与定位', 'Precision motion'],
  ['打印与包装生产线', 'Additive manufacturing and packaging'],
  ['供水与暖通', 'Water and climate'],
  ['运动与康复训练', 'Sports and exercise'],
  ['建筑、物流与能源', 'Infrastructure and logistics'],
  ['清洁与个人护理', 'Cleaning and personal care'],
  ['公共交通与休闲设施', 'Transport and recreation'],
  ['微型器件与机电系统', 'Miniature devices'],
  ['生活材料与可展结构', 'Materials and deployables'],
]
export const topicOf = item => (item.modern ? (item.project ? Math.ceil(item.project / 10) : 0) : null)
