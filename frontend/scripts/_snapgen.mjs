import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const src = readFileSync("../server/report.go", "utf8");
const start = src.indexOf("Parse(`") + "Parse(`".length;
const end = src.indexOf("`))", start);
if (start < "Parse(`".length || end < 0) throw new Error("template not found");
const tmpl = src.slice(start, end);

const prog = `package main

import (
	"bytes"
	"fmt"
	"html/template"
	"os"
)

type Object map[string]any

func main() {
	tmpl := template.Must(template.New("report").Parse(` + "`" + tmpl + "`" + `))
	data := Object{
		"Info": [][2]string{
			{"客户代码", "黄**立"},
			{"统计来源", "bank_statement"},
			{"统计期间", "2026-01-01 至 2026-12-10"},
			{"操作/签发人", "清***员"},
		},
		"Money": [][2]string{
			{"原始总流入", "17,362,912.13 元"},
			{"归属范围外", "0.00 元"},
			{"疑似重复隔离额", "0.00 元"},
			{"无效行可识别流入", "0.00 元"},
			{"当前测算流入", "12,480,330.50 元"},
			{"暂计经营（未核实）", "3,204,118.00 元"},
			{"已剔除", "1,120,400.25 元"},
			{"待核实", "557,863.38 元"},
			{"人工已确认经营", "982,000.00 元"},
			{"当前范围支出", "-6,431,208.77 元"},
			{"期间分摊月均", "1,040,027.54 元"},
			{"完整自然月均", "1,188,540.20 元"},
		},
		"Warnings": []string{
			"资料归属未确认：6230399991052854896-202611130927519.pdf",
			"当前范围无可用交易",
			"统计期间与资料完整性未确认",
		},
		"Disclaimer": "For internal screening only. Lenient figures are not bank-approved revenue; final decisions follow verified files and bank review.",
		"Stage": "正式内部初筛版本 · 非授信审批",
		"Created": "2026-11-23T03:56:24Z",
		"Statement": "已对照合成原件，金额与标签口径一致；未确认归属资料不纳入本次测算。",
		"Operator": "清***员",
		"SignDate": "2026-11-23",
		"IsFormal": true,
		"MonthCount": "11",
		"PendingCount": "6",
	}
	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, data); err != nil { panic(err) }
	if err := os.WriteFile(os.Args[1], buf.Bytes(), 0644); err != nil { panic(err) }
	fmt.Println("written", buf.Len())
}
`;
mkdirSync("../.local/snapgen", { recursive: true });
writeFileSync("../.local/snapgen/main.go", prog);
console.log("generator written");
