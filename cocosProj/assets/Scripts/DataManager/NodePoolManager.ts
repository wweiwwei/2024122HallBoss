import WindowName from "../Window/WindowName";
import RaceWindowName from "../Race/Window/RaceWindowName";

export default class NodePoolManager {
    private static _instance: NodePoolManager;

    public static get s_instance(): NodePoolManager {
        if (!NodePoolManager._instance) {
            NodePoolManager._instance = new NodePoolManager();
        }
        return NodePoolManager._instance;
    }

    constructor() {
        this.initNodePool();
    }

    private MissionIconNodePool: cc.NodePool;
    private TalentIconNodePool: cc.NodePool;
    private FacilityListNodePool: cc.NodePool;
    private MineBrickNodePool: cc.NodePool;

    private RaceFacilityNodePool: cc.NodePool;
    private TipNodePool: cc.NodePool;
    public GoodsAwardEffectNodePool: cc.NodePool;
    public ObtainEffectNodePool: cc.NodePool;

    private initNodePool() {
        this.initMissionIconNodePool();
        this.initTalentIconNodePool();
        this.initFacilityListNodePool();
        this.initRaceFacilityListNodePool();
        // this.initMineBrickNodePool();
        this.initGoodsAwardEffectNodePool();
        // this.initTipNodePool();
        this.initObtainEffectNodePool();
    }

    initObtainEffectNodePool() {
        this.ObtainEffectNodePool = new cc.NodePool();
        GAssets.load(WindowName.ObtainEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 10; i++) {
                    const node = cc.instantiate(prefab);
                    this.ObtainEffectNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    initTipNodePool() {
        this.TipNodePool = new cc.NodePool();
        GAssets.load(WindowName.Tip, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 20; i++) {
                    const node = cc.instantiate(prefab);
                    this.TipNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    initGoodsAwardEffectNodePool() {
        this.GoodsAwardEffectNodePool = new cc.NodePool();
        GAssets.load(WindowName.GoodsAwardEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 5; i++) {
                    const node = cc.instantiate(prefab);
                    this.GoodsAwardEffectNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    private initMissionIconNodePool() {
        this.MissionIconNodePool = new cc.NodePool();
        GAssets.load(WindowName.MissionIcon, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 35; i++) {
                    const node = cc.instantiate(prefab);
                    this.MissionIconNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    private initTalentIconNodePool() {
        this.TalentIconNodePool = new cc.NodePool();
        GAssets.load(WindowName.TalentIcon, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 35; i++) {
                    const node = cc.instantiate(prefab);
                    this.TalentIconNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    private initFacilityListNodePool() {
        this.FacilityListNodePool = new cc.NodePool();
        GAssets.load(WindowName.FacilityListItem, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 20; ++i) {
                    this.FacilityListNodePool.put(cc.instantiate(prefab));
                }
            } else {
                console.log(err);
            }
        })
    }

    private initRaceFacilityListNodePool() {
        this.RaceFacilityNodePool = new cc.NodePool();
        GAssets.load(RaceWindowName.RaceFacilityListItem, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 20; ++i) {
                    this.RaceFacilityNodePool.put(cc.instantiate(prefab));
                }
            } else {
                console.log(err);
            }
        })
    }


    private initMineBrickNodePool() {
        this.MineBrickNodePool = new cc.NodePool();
        GAssets.load(WindowName.MineBrick, cc.Prefab, (err, prefab: cc.Prefab) => {
            if (err == null) {
                for (let i = 0; i < 72; i++) {
                    const node = cc.instantiate(prefab);
                    this.MineBrickNodePool.put(node);
                }
            } else {
                console.log(err);
            }
        });
    }

    getMissionIconNodePool() {
        return this.MissionIconNodePool;
    }

    getTalentIconNodePool() {
        return this.TalentIconNodePool;
    }

    getFacilityListNodePool() {
        return this.FacilityListNodePool;
    }

    getMineBrickNodePool() {
        return this.MineBrickNodePool;
    }

    getRaceFacilityListNodePool() {
        return this.RaceFacilityNodePool;
    }

    async getGoodsAwardEffectNodePool(): Promise<cc.Node> {
        return new Promise((res, rej) => {
            let node
            if (this.GoodsAwardEffectNodePool.size() > 0) {
                node = this.GoodsAwardEffectNodePool.get();
                res(node);
            } else {
                GAssets.load(WindowName.GoodsAwardEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        node = cc.instantiate(prefab);
                        res(node);
                    } else {
                        console.log(err);
                        res(null);
                    }
                });
            }

        })
        // return this.GoodsAwardEffectNodePool;
    }

    async getObtainEffectNodePool(): Promise<cc.Node> {
        return new Promise((res, rej) => {
            if (this.ObtainEffectNodePool.size() > 0) {
                res(this.ObtainEffectNodePool.get());
            } else {
                GAssets.load(WindowName.ObtainEffect, cc.Prefab, (err, prefab: cc.Prefab) => {
                    if (err == null) {
                        res(cc.instantiate(prefab));
                    } else {
                        console.log(err);
                        res(null);
                    }
                });
            }
        })
    }


    getTipNodePool() {
        return this.TipNodePool;
    }
}
