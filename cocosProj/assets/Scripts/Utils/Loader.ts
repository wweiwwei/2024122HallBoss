import { ManorWareHouseEnum } from "../aaa/GEnum";
import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import FacilityManager from "../DataManager/FacilityManager";
import ManorManager from "../DataManager/ManorManager";
import RaceData from "../Race/Data/RaceData";

export default class Loader {
    static loadFacilityPrefab(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getFacilityTblById(id);
        let lv = GameDef.SystemInclude.serverSettlement ? GModel.facility.getFacilityLevel(id) : FacilityManager.s_instance.getFacilityLevel(id);
        let path = tbl.Prefab[lv - 1] || tbl.Prefab[0];
        return this.loadRes(GameDef.FacilityPrefabDir + path, cc.Prefab, succ, fail);
    }

    static loadRaceFacilityPrefab(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getFacilityTblById(id);
        let lv = RaceData.s_instance.getManager("Facility").getFacilityLevel(id);
        let path = tbl.Prefab[lv - 1] || tbl.Prefab[0];
        return this.loadRes(GameDef.FacilityPrefabDir + path, cc.Prefab, succ, fail);
    }

    static loadPlayerSevenDayMissionPrefab(path: string) {
        return new Promise<cc.Prefab>((resolve, reject) => {
            this.loadRes(GameDef.NewPlayerSevenDayMissionThemeyPrefabDir + path, cc.Prefab, resolve, reject)
        })
    }

    static loadManorBuildingPrefab(path: string) {
        return new Promise<cc.Prefab>((resolve, reject) => {
            this.loadRes(GameDef.ManorBuildingPrefabDir + path, cc.Prefab, resolve, reject)
        })
    }

    static loadMaterialImgById(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getMaterialTblById(id);
        return this.loadMaterialImg(tbl.Image, succ, fail);
    }

    static loadFishImgById(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getMaterialTblById(id);
        return this.loadFishImg(tbl.Image, succ, fail);
    }

    static loadTreasureChestImgById(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getTreasureChestTblById(id);
        return this.loadRes(GameDef.TreasureChestTexDir + tbl.Img, cc.SpriteFrame, succ, fail);
    }

    static loadCollectionImgById(id: number, succ: Function, fail?: Function) {
        let tbl = GTable.getCollectionTblById(id);
        return this.loadRes(GameDef.MissionIconTexDir + tbl.Img, cc.SpriteFrame, succ, fail);
    }

    static loadCollectionImg(img: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.MissionIconTexDir + img, cc.SpriteFrame, succ, fail);
    }

    static loadMaterialImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.MaterialTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadFishImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.MaterialTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadExploreMapImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.ExploreMapDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadMakeTagImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.MakeTagTexDir + name, cc.SpriteFrame, succ, fail);
        // return this.loadRes([GameDef.MakeTagTexDir + name, `${GameDef.MakeTagTexDir}${name}_grey`], cc.SpriteFrame, succ, fail);
    }

    static loadFacilityTagImg(name: string, succ: Function, fail?: Function) {
        if (name == "") return;
        return this.loadRes(GameDef.FacilityTagTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadEmployeeIconImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.EmployeeIconTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadSkillImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.SkillTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadMissionImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.MissionIconTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadTalentImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.TalentIconTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadDialogImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.DialogIconTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadEmployeeSpine(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.SpineTexDir + name + "/" + name, sp.SkeletonData, succ, fail);
    }

    static loadChestSpine(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.ChestSpineDir + name + "/" + name, sp.SkeletonData, succ, fail);
    }

    static loadLvIconImg(name: string, succ: Function, fail?: Function) {
        return this.loadRes(GameDef.LvIconTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadCurrencyImg(id: number, succ: Function, fail: Function) {
        return this.loadRes(GameDef.CurrencyTexDir + id, cc.SpriteFrame, succ, fail);
    }

    static loadChargeGiftImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.ChargeGiftTexDir + name, cc.SpriteFrame, succ, fail);
    }

    static loadJingsawImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.JingsawImg + name, cc.SpriteFrame, succ, fail);
    }

    static loadSkinImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.SkinImg + name, cc.SpriteFrame, succ, fail);
    }

    static loadTopupImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.Topup + name, cc.SpriteFrame, succ, fail);
    }

    static loadGodImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.God + name, cc.SpriteFrame, succ, fail);
    }

    static loadEmployeeImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.Employee + name, cc.SpriteFrame, succ, fail);
    }

    static loadChestImg(name: string, succ: Function, fail: Function) {
        return this.loadRes(GameDef.Chest + name, cc.SpriteFrame, succ, fail);
    }

    static loadCommonById(id: number, succ: Function, fail?: Function) {
        const materialTbl = GTable.getMaterialTblById(id);
        const chestTbl = GTable.getTreasureChestTblById(id);
        const integralChestTbl = GTable.getIntegralChestTblById(id);
        const collectionTbl = GTable.getCollectionTblById(id);
        const FacilityTbl = GTable.getFacilityTblById(id);
        const EmployeeTbl = GTable.getEmployeeTblById(id);
        if (id < 10) {
            this.loadCurrencyImg(id, succ, fail);
        } else if (materialTbl) {
            this.loadMaterialImg(materialTbl.Image, succ, fail);
        } else if (integralChestTbl) {
            Loader.loadRes(
                "resources/Textures/Dialog/Integral/" + integralChestTbl.Img,
                cc.SpriteFrame,
                (img: cc.SpriteFrame) => {
                    succ(img);
                }
            );
        } else if (chestTbl) {
            this.loadTreasureChestImgById(id, succ, fail);
        } else if (collectionTbl) {
            this.loadCollectionImgById(id, succ, fail);
        } else if (FacilityTbl) {
            this.loadFacilityTagImg(FacilityTbl.TagImg, succ, fail);
        } else if (EmployeeTbl) {
            this.loadEmployeeIconImg(EmployeeTbl.Img, succ, fail);
        } else {
            // 庄园
            const e = ManorManager.s_instance.getIdByManorWareHouseEnum(id)
            const tbl = ManorManager.s_instance.getTblById(id)
            if ([ManorWareHouseEnum.SEED, ManorWareHouseEnum.SEEDLINGS, ManorWareHouseEnum.FLOWERS].includes(e)) {
                // 花
                Loader.loadRes("Manor/Textures/Icon/plant/" + tbl.Img, cc.SpriteFrame, succ, fail)
            } else if ([ManorWareHouseEnum.PETEGGS, ManorWareHouseEnum.YOUNG, ManorWareHouseEnum.MATUREPETS].includes(e)) {
                // 宠物
                Loader.loadRes("Manor/Textures/Icon/animal/" + tbl.Img, cc.SpriteFrame, succ, fail)
            } else if (e === ManorWareHouseEnum.DECORATION) {
                Loader.loadRes("Manor/Textures/Icon/bouquet/" + tbl.Img, cc.SpriteFrame, succ, fail)
                // 还需要打开属性
            }
        }
    }

    static loadRes(path, type: typeof cc.Asset = cc.SpriteFrame, succ?: Function, fail?: Function) {
        if (typeof path == "string") {
            if (path.indexOf("Manor/") != -1 && (PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME)) {
                path = "resources/" + path;
            }
            GAssets.load(path, type, (err, res) => {
                if (err == null) {
                    if (succ) succ(res)
                } else {
                    console.log(err.message);
                    if (fail) fail(fail)
                }
            });
        }

        // cc.resources.load(path, type, function (err, res: any) {
        //     if (err == null) {
        //         if (succ) succ(res)
        //     } else {
        //         console.log(err.message);
        //         if (fail) succ(fail)
        //     }
        // })
    }

    private static loadResWithPromise(path, type: typeof cc.Asset = cc.SpriteFrame) {
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            GAssets.load(path, type, (err, res: any) => {
                if (err == null) {
                    resolve(res);
                } else {
                    console.log(err.message);
                    reject(err);
                }
            });
        })
        // return new Promise<cc.SpriteFrame>((resolve, reject) => {
        // })
    }

    static loadFacilityTagImgWithPromise(name: string,) {
        return this.loadResWithPromise(GameDef.FacilityTagTexDir + name, cc.SpriteFrame);
    }

    static loadMaterialImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.MaterialTexDir + name, cc.SpriteFrame);
    }

    static loadPackBannerWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.PackBannerDir + name, cc.SpriteFrame);
    }

    static loadPackTitleWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.PackTitleDir + name, cc.SpriteFrame);
    }

    static loadActivityImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.ActivityDir + name, cc.SpriteFrame);
    }

    static loadFundImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.FundDir + name, cc.SpriteFrame);
    }

    static loadMainEntranceImgWithPromise(name: string, cb: Function) {
        GAssets.load(GameDef.MainEntranceDir + name, cc.SpriteFrame, (err, sf) => {
            cb(err, sf);
        });
    }

    static loadLargeImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.LargeImgDir + name, cc.SpriteFrame);
    }

    static loadAncientTreeImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.AncientTreeDir + name, cc.SpriteFrame);
    }

    static loadNewPlayerPackageImgWithPromise(name: string) {
        return this.loadResWithPromise(GameDef.NewPlayerPackageDir + name, cc.SpriteFrame);
    }

    /** 庄园建筑icon */
    static loadManorBuildingIcon(name: string) {
        return this.loadResWithPromise(GameDef.ManorBuildingIconDir + name, cc.SpriteFrame);
    }

    /** 庄园建筑图片 */
    static loadManorBuildingImg(name: string) {
        return this.loadResWithPromise(GameDef.ManorBuildingImgDir + name, cc.SpriteFrame);
    }

    /** 周年庆活动图片 */
    static loadGroupPurchassesImg(name: string) {
        return this.loadResWithPromise(GameDef.ManorBuildingImgDir + name, cc.SpriteFrame);
    }

    /** 庄园钓鱼 */
    static loadManorAngleFishImg(name: string) {
        return this.loadResWithPromise(GameDef.AngleImg + name, cc.SpriteFrame);
    }

    static loadCommonImgWithPromise(id: number) {
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            this.loadCommonById(id, (res) => {
                resolve(res);
            }, () => {
                reject();
            })
        })
    }

}