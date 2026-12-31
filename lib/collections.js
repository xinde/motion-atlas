import { topics, topicOf } from './everyday.js'

// Each catalog stores a stable group number in its links. Keep the original
// Everyday topic IDs (including zero) independent of the Q collection.
export const curiosityTopics = {
  1: ['几何与运动', 'Geometry in motion'],
  2: ['特殊传动与驱动', 'Drives and actuators'],
  3: ['机器人与材料', 'Robotics and materials'],
}
export const collections = {
  classics: {
    topics: {
      1: ['机构演变', 'Kinematic inversions and variants'],
      2: ['导向与停歇', 'Guidance and dwell'],
      3: ['几何变换', 'Geometric transformations'],
      4: ['机械绘图与计算', 'Plotting and computation'],
      5: ['复合传动', 'Compound drives'],
    },
    group: item => item.classicTopic,
    search: '经典机构续篇|经典续篇|classics|classical mechanisms',
  },
  modern: { topics, group: topicOf, search: 'modern|everyday|现代生活' },
  curiosities: {
    topics: curiosityTopics,
    group: item => Math.ceil(item.curiosity / 10),
    search: '奇巧机构|奇巧|奇特|curiosities|curious',
  },
}
