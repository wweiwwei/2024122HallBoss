import { CollectionBuffTbl } from "../tblDataManager/CollectionBuffTbl";
import { CollectionExpTbl } from "../tblDataManager/CollectionExpTbl";
import ArrayTool from "../Utils/ArrayTool";

export class CollectionIndex {

    collectionExpMap: { [quality: number]: { [lv: number]: number } } = (() => {
        const res = {}
        const expTbls: CollectionExpTbl[] = ArrayTool.ObjectToArray(GTable.getAllCollectionExpTbl());
        expTbls.forEach(tbl => {
            // 构造经验查询表
            if (!res[tbl.quality]) {
                res[tbl.quality] = {};
            }
            res[tbl.quality][tbl.Lv] = tbl.exp;
        })
        return res
    })();
    collectionBuffTbls: { [collectionId: number]: { [lv: number]: CollectionBuffTbl } } = (() => {
        const res = {}
        const buffTbls: CollectionBuffTbl[] = ArrayTool.ObjectToArray(GTable.getAllCollectionBuffTbl());
        buffTbls.forEach(tbl => {
            // 构造Buff等级查询表
            if (!res[tbl.CollectionId]) {
                res[tbl.CollectionId] = {};
            }
            res[tbl.CollectionId][tbl.Lv] = tbl;
        });
        return res
    })()
}