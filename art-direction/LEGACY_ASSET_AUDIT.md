# Legacy asset audit / 旧风格素材替换清单

审计基线：living-earth-main.zip 叠加截至 life-world-map-replacement.zip 的九个增量包。以下为实际文件与入口，状态均指后续替换计划。

| Priority / module | Existing entry points | Replacement boundary | Status |
|---|---|---|---|
| P0 头像 | visual.js：lookOf、portrait、pic；32×32 像素头像，脸型与发型变化有限。 | 统一外观解析、头像和缓存；保留 ID、look、年龄。 | Pending replacement |
| P0 角色与动作 | pixel-sprites.js：PIXEL_SPRITES；pixel-animation.js：pxPalette、pxRaster、pxRenderScene、draw_。 | 替换像素图集、绘制与部件；复用动作语义、接触约束及状态。 | Pending replacement |
| P0 人物数据 | family.js：make、nativeAdult、birth；look 主要为发色与眼色。 | 新增稳定外观字段的兼容层；保留亲属、继承、职业、存档。 | Pending replacement |
| P1 场景与物件 | pixel-animation.js：pxRoomBackground、pxEnvironment、pxPet；environment.js：envDrawPixelObject、drawEnvironmentMap、envObjectIcon。 | 替换场景、家具、动物、物品图标；保留房间拓扑、可达性与物件 ID。 | Pending replacement |
| P1 旧反馈 | feedback.js：drawActionActor、drawActionProps；scene-feedback.js：drawSceneActor、drawSceneProps。 | 检查所有备用渲染路径；保留声音、事件结算、动作描述与计时。 | Pending replacement |
| P1 显示样式 | index.html、app.css：.face、.scene、.action-preview、#env-map 的 pixelated/crisp-edges。 | 新资产接入后取消对应像素化显示；不动地图原图放大策略。 | Pending replacement |
| P2 图标与地图 | world-map.js：drawMarker；index.html 导航 SVG；tokens.css、components.css。 | 逐步统一图标与装饰；保留标记坐标、雾层、UI 布局。 | Pending replacement |

保留：world-atlas.png、world-map-data.js 的地理数据、地图交互与探索；stages.js、rewards.js、ambient.js、action-validation.js、mind.js 的游戏规则。旧像素素材在替换版本通过验收前保留，避免角色消失。

## Baseline archives (in overlay order)

- living-earth-main.zip
- life-zh-rewards.zip
- life-action-family.zip
- life-action-balance.zip
- life-environment-ux.zip
- life-ambient-interaction.zip
- life-action-availability-fix.zip
- life-event-scene-integration.zip
- life-high-quality-animation.zip
- life-world-map-replacement.zip

No live repository verification or runtime changes in this documentation release.
