import { baseUpload, copyCode, copyTable, parseTable } from "./BaseTask";
import { makeTableConfig, manualText, serverList, uploadMap } from "./Config";

export const makeScalaServerTable = () => {
    const datas = parseTable(makeTableConfig.scala.source)
    copyTable(datas, makeTableConfig.scala.tableTarget);
    copyCode("scala", datas, makeTableConfig.scala.codeTarget);
}

export const makeKotlinServerTable = () => {
    const datas = parseTable(makeTableConfig.kotlin.source)
    copyTable(datas, makeTableConfig.kotlin.tableTarget);
    copyCode("kotlin", datas, makeTableConfig.kotlin.codeTarget);
}

export const makeBattleServerTable = () => {
    const datas = parseTable(makeTableConfig.battle.source)
    copyTable(datas, makeTableConfig.battle.tableTarget);
    copyCode("typescript", datas, makeTableConfig.battle.codeTarget);
}

export const makeServerLangTable = () => {
    const datas = parseTable(makeTableConfig.serverLang.source)
    copyTable(datas, makeTableConfig.serverLang.tableTarget);
}

export const uploadProcess = async (uType: "gameTable" | "langTable") => {
    const readLine = require("readline-sync")
    console.log("==================选择服务器==================")
    serverList.forEach((k, i) => {
        console.log(i, k.label)
    })
    console.log("请输入对应的编号并回车")
    const index = readLine.question()
    await baseUpload(
        uploadMap[uType].source,
        serverList[Number(index)].url,
        uploadMap[uType].path,
    )
}

export const showManual = () => {
    console.log(manualText)
}