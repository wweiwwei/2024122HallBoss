import { makeBattleServerTable, makeKotlinServerTable, makeScalaServerTable, makeServerLangTable, showManual, uploadProcess } from "./Task";

export const taskList: {
    label: string;
    func: Function;
}[] = [
        { label: "服务器多语言打表", func: makeServerLangTable },
        { label: "上传并更新服务器多语言表", func: async () => { await uploadProcess("langTable") } },
        { label: "上传并更新服务器游戏表", func: async () => { await uploadProcess("gameTable") } },
        { label: "kotlin服务器打表", func: makeKotlinServerTable },
        { label: "战斗服务器打表", func: makeBattleServerTable },
        { label: "scala服务器打表", func: makeScalaServerTable },
        { label: "显示常用操作说明", func: showManual },
    ]

export const makeTableConfig = {
    scala: {
        source: ["../多语言表/"],
        tableTarget: ["../GameServer/src/main/resources/table/"],
        codeTarget: ["../GameServer/src/main/scala/com/handsome/game/table/"]
    },
    kotlin: {
        source: ["../多语言表/"],
        tableTarget: ["./target/kotlin/"],
        codeTarget: ["./target/kotlin/"]
    },
    battle: {
        source: ["../多语言表/"],
        tableTarget: ["../BattleServer/src/resources/"],
        codeTarget: ["../BattleServer/src/tbl/"]
    },
    serverLang: {
        source: ["./服务器多语言表/"],
        tableTarget: ["./target/multiLang/"],
    }
}

export const serverList = [
    { label: "测试服", url: "https://test.handsome.fun/" },
    { label: "国内正式服", url: "https://helloboss.handsome.fun/" },
    { label: "美国龙锐服", url: "https://loongcheer.handsome.fun/" },
    { label: "本地服", url: "http://192.168.1.16:9001/" },
]


export const uploadMap = {
    "gameTable": {
        path: "/version/setServerGameTable",
        source: "./target/kotlin/table.json"
    },
    "langTable": {
        path: "/version/setServerLangTable",
        source: "./target/multiLang/table.json"
    }
}

export const manualText = `
==========常用操作===============

更新服务器多语言表
    1.服务器多语言打表
    2.上传并更新服务器多语言表

更新服务器游戏表
    -注意任何表结构的变更都需要更新代码，不能直接更表
    -更新游戏表建议先使用测试服进行测试
    1.kotlin服务器打表
    2.上传并更新服务器游戏表
============结束=================
`
