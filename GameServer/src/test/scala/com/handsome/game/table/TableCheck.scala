package com.handsome.game.table

import org.scalatest.wordspec.AnyWordSpecLike

class TableCheck extends AnyWordSpecLike {

    "建筑表格" must {

        "所有建筑都需要有对应的attr表" in {
            val attrSet = GTable.facilityAttrTblList.map(_.facilityId).toSet
            val notMatch = GTable.facilityTblMap.keySet.diff(attrSet)
            assert(notMatch.isEmpty,"所有建筑都需要有对应的attr表" + notMatch)
        }

        "升级数据配置需要对应" in {
            val notMatch = GTable.facilityAttrTblList.filterNot(t=>{
                val bol1 = if(t.upgradeCoin.length > 1){
                    t.upgradeCoin.length * 2 == t.upgradeMaterial.length &&
                        t.upgradeCoin.length * 2 == t.upgradeCount.length
                }else{
                    true
                }
                val bol2 = if(t.upgradeReward.length > 1){
                    t.upgradeCoin.length == t.upgradeReward.length
                } else{
                    true
                }
                val bol3 = if(t.powerRecover.length > 1){
                    t.upgradeCoin.length == t.powerRecover.length
                }else{
                    true
                }
                bol1 && bol2 && bol3
            })
            assert(notMatch.isEmpty,"FacilityAttr存在升级数据配置不对应的情况" + notMatch)
        }
    }

    "宝箱和许愿牌表格" must {

        "可开启许愿牌的宝箱需要有对应的权重配置" in {
            val notMatch = GTable.treasureChestTblList
                .filter(t => t.collection.length == 3 && t.collection(0) > 0)
                .map(_.id)
                .toSet
                .diff(GIndex.collection.collectionWeightByChestId.keySet)
            assert(notMatch.isEmpty,"可开启许愿牌的宝箱需要有对应的权重配置" + notMatch)
        }

        "宝箱每种材料应该都配置概率和数量" in {
            val notMatch = GTable.treasureChestTblList.filter(t=>{
                t.materialProbability.length > t.materialId.length ||
                t.materialProbability.length > t.materialMin.length ||
                t.materialProbability.length > t.materialMax.length
            })
            assert(notMatch.isEmpty,"宝箱每种材料应该都配置概率和数量" + notMatch)
        }

    }

}
