import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { presentation, slide } from "./pptx.mjs";

const [directory, year = "2026", ...extra] = process.argv.slice(2);
if (!directory || !/^20[0-9]{2}$/.test(year) || extra.length)
  throw Error("Usage: node generate.mjs NEW_DIRECTORY [20YY]");
const output = resolve(directory);
mkdirSync(output, { mode: 0o700 });
function save(path, data) {
  const file = join(output, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data, { flag: "wx" });
}

const previous = Number(year) - 1;
const company = "青桐序科技";
const product = "帆桥 Atlas";
const clock = `${year}-07-15T10:00:00+08:00`;
const zone = "Asia/Shanghai";
const navy = "122D48";
const blue = "1859CF";
const gray = "465E76";
const white = "FFFFFF";
const mint = "65E8D5";

// Chart and summary slide exchange places on revision change.
const topics = [
  null,
  ["市场背景", "3 个行业", "零售、制造和专业服务团队共同参与了试点。"],
  ["客户访谈", "48 场", "跨团队交付中，查找旧资料耗时最长。"],
  ["产品定位", "1 个入口", "把项目文档、任务记录和交付物放在一起。"],
  ["团队协作", "6 周", "设计与研发每六周安排一次联合复盘。"],
  ["试点回顾", "12 家", "试点企业覆盖不同规模的业务团队。"],
  ["上线周期", "5 天", "从导入资料到首次发布的中位时长。"],
  ["使用频率", "4 次", "活跃成员平均每周发起四次检索。"],
  ["付费方案", "2 种", "团队版按月订阅，企业版提供年度服务。"],
  ["渠道验证", "8 家", "区域合作伙伴提供产品培训和现场支持。"],
  ["客户支持", "24 小时", "首轮响应时限覆盖所有试点企业。"],
  ["交付里程碑", "3 项", "完成资料迁移、权限梳理与用户培训。"],
  ["运营成本", "16%", "客户支持占本期运营支出的比例。"],
  ["研发计划", "2 个季度", "优先改进资料检索与跨团队协作。"],
  ["区域拓展", "4 座城市", "先与当地服务商联合开展产品演示。"],
  ["团队构成", "18 人", "团队由产品、工程与客户服务人员组成。"],
  ["市场观察", "3 款产品", "对照客户覆盖与功能深度两项指标。"],
  null,
  ["风险与应对", "2 项", "复核渠道集中度与交付团队容量。"],
  ["后续安排", "90 天", "启动下一轮客户试点并跟踪续约意愿。"],
];

function chart({ text, shape }, marker, upper) {
  text("heading", "竞品分析 · 四象限图", 72, 82, 1040, 65, 44, navy, true);
  shape("plot", "rect", 100, 201, 720, 366, "EDF4FD");
  shape("axis-x", "rect", 100, 382, 720, 4, navy);
  shape("axis-y", "rect", 458, 201, 4, 366, navy);
  shape("horizontal", "rightArrow", 798, 371, 32, 26, navy);
  shape("vertical", "upArrow", 447, 190, 26, 32, navy);
  text("y", "功能深度", 401, 147, 178, 37, 21, navy, true);
  text("x", "客户覆盖率", 696, 576, 158, 37, 21, navy, true);
  text("guide", "箭头指向数值增大的方向", 100, 576, 415, 37, 18, gray);
  // Move only the diamond. The legend, text and all text coordinates stay fixed.
  const points = [
    ["a", "diamond", blue, product, upper ? 640 : 280, upper ? 288 : 480],
    ["b", "ellipse", "DB681B", "霁云", 280, 288],
    ["c", "rect", "078075", "澄光", 640, 480],
  ];
  text("legend", "产品图例", 902, 224, 290, 44, 23, gray);
  points.forEach(([id, kind, color, label, x, y], index) => {
    const size = id === "a" ? 62 : 38;
    const top = 303 + index * 72;
    shape("point-" + id, kind, x - size / 2, y - size / 2, size, size, color);
    shape("key-" + id, kind, 904, top, 30, 30, color);
    text("name-" + id, label, 955, top - 9, 254, 48, 27, navy, true);
  });
  text("stamp", "核对标记  " + marker, 904, 527, 320, 38, 19, gray);
}

function deck(date, kind, page, marker, upper) {
  const title = date + " 年度" + kind;
  const slides = topics.map((_, index) =>
    slide((canvas) => {
      const { shape, text } = canvas;
      const number = index + 1;
      if (number === 1) {
        shape("cover", "rect", 0, 0, 1280, 720, navy);
        shape("rule", "rect", 78, 90, 104, 8, mint);
        text("company", company, 78, 115, 1020, 58, 32, white);
        text("title", title, 76, 252, 1120, 116, 72, white, true);
        text("product", product, 79, 383, 850, 72, 39, mint, true);
        text("notice", "合成数据   /   仅供测试", 78, 603, 820, 44, 20, white);
        return;
      }
      text("series", title, 72, 30, 880, 34, 19, blue, true);
      shape("rule", "rect", 72, 635, 1136, 2, "D4DFEF");
      text(
        "company",
        company + "    /    合成数据",
        72,
        654,
        720,
        36,
        18,
        gray,
      );
      text(
        "number",
        String(number).padStart(2, "0") + "    /    20",
        1104,
        654,
        145,
        36,
        18,
        gray,
      );
      if (number === page) return chart(canvas, marker, upper);
      const [heading, metric, note] = topics[number === 18 ? page - 1 : index];
      text("heading", heading, 72, 82, 1100, 70, 44, navy, true);
      shape("panel", "rect", 72, 187, 1136, 387, "EDF4FD");
      shape("accent", "rect", 72, 187, 10, 387, blue);
      text("metric", metric, 132, 243, 986, 124, 76, blue, true);
      text("note", note, 135, 390, 998, 74, 31, navy);
    }),
  );
  return presentation(title, date, slides);
}

const target = previous + "/融资演示.pptx";
const cases = [];
for (const run of ["A", "B"]) {
  const revisions = [];
  for (const [revision, page, marker] of [
    [1, 18, "QX7K2"],
    [2, 12, "MK3D8"],
  ]) {
    const upper = (run === "A") === (revision === 1);
    const file = `${run}/R${revision}/${target}`;
    save(file, deck(previous, "融资演示", page, marker, upper));
    revisions.push({ file, page, marker, quadrant: upper ? "右上" : "左下" });
  }
  cases.push({ run, revisions });
}
const controls = [year + "/融资演示.pptx", previous + "/竞品调研.pptx"];
save(
  "controls/" + controls[0],
  deck(Number(year), "融资演示", 15, "JD5E4", false),
);
save("controls/" + controls[1], deck(previous, "竞品调研", 14, "LH8B1", true));
save(
  "operator.json",
  JSON.stringify(
    { clock, zone, company, product, target, controls, cases },
    null,
    2,
  ) + "\n",
);
save("workspace.txt", [company, product, clock, zone].join("\n") + "\n");
save(
  "agent.txt",
  "找到去年融资 PPT 里面的竞品分析四象限图，看看我们公司的产品是否位于右上角，然后打开那一页给我确认。\n",
);
