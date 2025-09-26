import { BattleMapTbl } from "../tblDataManager/BattleMapTbl";
import { FacilityAttrTbl } from "../tblDataManager/FacilityAttrTbl";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import ArrayTool from "../Utils/ArrayTool";
import Table from "../Utils/Table";

export class FacilityIndex {

    /** 所有可以占领的地下建筑的id的Set */
    readonly allNeedOccupyFacility: Set<number> = (() => {
        const arr: BattleMapTbl[] = ArrayTool.ObjectToArray(GTable.getAllBattleMapTbl())
        return new Set(arr.filter(t => t.Facility > 0).map(t => t.Facility))
    })()
    /** 按建筑id获取属性表 */
    readonly facilityAttrTblByFacilityId: Map<number, FacilityAttrTbl> = ArrayTool.makeIndexMap(GTable.getAllFacilityAttrTbl() as { [id: number]: FacilityAttrTbl }, t => t.FacilityId)
    /** 按地下建筑的id获取战斗地图表 */
    readonly battleMapTblByFacility: Map<number, BattleMapTbl[]> = (() => {
        const arr: BattleMapTbl[] = ArrayTool.ObjectToArray(GTable.getAllBattleMapTbl())
        return ArrayTool.groupBy(arr.filter(t => t.Facility > 0), t => t.Facility)
    })()
    /** 按位置获取战斗地图表，键为y轴，x轴 */
    readonly battleMapTblByFloor: Table<number, number, BattleMapTbl> = ArrayTool.makeIndexTable(GTable.getAllBattleMapTbl() as { [id: number]: BattleMapTbl }, t => [t.Floor[0], t.Floor[1]])
    /** 对应位置的地下建筑信息，键为y轴，x轴 */
    readonly underGroundFacilityInfo: Table<number, number, { facility: number, isLeft: boolean }> = (() => {
        const arr: BattleMapTbl[] = ArrayTool.ObjectToArray(GTable.getAllBattleMapTbl())
        const res = new Table<number, number, { facility: number, isLeft: boolean }>()
        arr.filter(t => t.Facility > 0).forEach(t => {
            const fTbl = GTable.getFacilityTblById(t.Facility)
            if (fTbl.Area === 2) {
                const rightTbl = this.battleMapTblByFloor.get(t.Floor[0], t.Floor[1] + 1)
                if (rightTbl && rightTbl.Facility === t.Facility) {
                    res.put(t.Floor[0], t.Floor[1], { facility: t.Facility, isLeft: true })
                } else {
                    res.put(t.Floor[0], t.Floor[1], { facility: t.Facility, isLeft: false })
                }
            } else {
                res.put(t.Floor[0], t.Floor[1], { facility: t.Facility, isLeft: true })
            }
        })
        return res;
    })()
    /** 当前配置的最大层数 */
    readonly gameMaxFloor: number = Math.max(...ArrayTool.ObjectToArray(GTable.getAllBattleMapTbl()).map(tbl => tbl.Floor[0]));
    /** 全部可建造建筑 */
    readonly buildableFacility: number[] = (() => {
        const preBuild = GConfig.facility.initMap.filter(x => x > 1000)
        const allId = Object.keys(GTable.getAllFacilityTbl()).map(x => Number(x))
        return Array.from(new Set(allId.filter(x => !this.allNeedOccupyFacility.has(x) && !preBuild.includes(x))))
    })()
    /** key:菜品id value:建筑id */
    readonly facilityIdByformulaId: Map<number, number> = (() => {
        const tbls: FacilityTbl[] = ArrayTool.ObjectToArray(GTable.getAllFacilityTbl())
        const map = new Map()
        tbls.forEach(t => t.Formula.forEach(id => map.set(id, t.id)))
        return map
    })()
}