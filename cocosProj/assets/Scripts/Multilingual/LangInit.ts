import GameDef from "../Config/GameDef";

const { ccclass, property } = cc._decorator;

@ccclass
export default class LangInit extends cc.Component {
    @property(cc.JsonAsset) mLangugeGame: cc.JsonAsset = null;

    onLoad() {
        LangugeConfig.LangugeJSON.game = this.mLangugeGame.json;

        // let _url = `https://cdn.handsome.fun/PackageConfig/languge_game.json?${Date.now()}`;

        // GAssets.loadAsync(_url, cc.JsonAsset).then(res => {
        //     console.log("res:", res.json);
        // })

        if (cc.sys.localStorage.getItem("Lang")) {
            LanguageTool.setLanguage(JSON.parse(cc.sys.localStorage.getItem("Lang")));
        } else {
            LoongcherrSDK.getSystemInfo();
        }
    }
}

//扩展cc.Label，实现自动替换文本
if (!CC_EDITOR) {

    if (GameDef.SystemInclude.serverCode == "loongcheer" || GameDef.SystemInclude.serverCode == "test") {
        // 更换图片
        const spriteGet = Object.getOwnPropertyDescriptor(
            cc.Sprite.prototype,
            "spriteFrame"
        ).get;
        const spriteSet = Object.getOwnPropertyDescriptor(
            cc.Sprite.prototype,
            "spriteFrame"
        ).set;
        Object.defineProperty(cc.Sprite.prototype, "spriteFrame", {
            get() {
                // 上次加载失败，说明不是多语言图片，跳过多语言机制
                if (this._langSkipLoad) return spriteGet.call(this);
                const loadPath = `${LangugeConfig.myLanguge}/${this._spriteFrame && this._spriteFrame.name}`
                // 路径与上次加载的一致，跳过加载
                if (this._langLastLoadPath === loadPath) return spriteGet.call(this);
                // 初始化加载序号
                if (!this._langLoadId) this._langLoadId = 0
                this._langLoadId++
                const curLoadId = this._langLoadId
                // console.log(`load test load ${curLoadId} ${loadPath}`)
                // if ((this._spriteFrame != null && this._spriteFrame.name.indexOf("gsKey_") != -1) || this.gsKey) {
                if (this._spriteFrame != null || this.gsKey) {
                    LanguageTool.loadRes(
                        `resources/Multilingual/MulTexture/${loadPath}`,
                        cc.SpriteFrame,
                        (res) => {
                            // 加载序号不一致说明在前一次加载完成之前已经开始下一次加载，抛弃前一次的结果
                            // console.log(`load test loaded ${curLoadId} ${loadPath} ${curLoadId === this._langLoadId}`)
                            if (curLoadId === this._langLoadId) {
                                this._spriteFrame = res;
                                this._langLastLoadPath = loadPath
                            }
                            this._applySpriteFrame(this._spriteFrame);
                        },
                        (err) => {
                            this._langSkipLoad = true
                        }
                    );
                }
                return spriteGet.call(this);
            },
            set(v) {
                // 如果赋值图片路径名字与之前相同，则跳过赋值过程，避免图片被替换回中文
                // if (this._langLastLoadPath && this._langLastLoadPath === `${LangugeConfig.myLanguge}/${v.name}`) {
                //     // console.log(`load test skip ${LangugeConfig.myLanguge}/${v.name}`)
                //     return
                // }
                if (this._langSkipLoad) return spriteSet.call(this, v);
                const loadPath = `${LangugeConfig.myLanguge}/${v && v.name}`
                LanguageTool.loadRes(
                    `resources/Multilingual/MulTexture/${loadPath}`,
                    cc.SpriteFrame,
                    (res) => {
                        // 加载序号不一致说明在前一次加载完成之前已经开始下一次加载，抛弃前一次的结果
                        // console.log(`load test loaded ${curLoadId} ${loadPath} ${curLoadId === this._langLoadId}`)
                        this._spriteFrame = res;
                        this._langLastLoadPath = loadPath
                        this._applySpriteFrame(this._spriteFrame);
                    },
                    (err) => {
                        this._langSkipLoad = true
                        spriteSet.call(this, v);
                    }
                );
            },
        });
    }


    let oldStart = cc.Sprite.prototype["start"];
    cc.Sprite.prototype["start"] = function () {
        oldStart && oldStart.call(this);
    };

    const gkeyToStr = (gKey: string) => {
        let index = gKey.indexOf("gkey_");
        let pos = Number(gKey.substring(index + 5, index + 9));

        if (pos <= LangugeConfig.LangugeJSON.game.length - 1) {
            let str = gKey.replace(
                "gkey_" + pos,
                LangugeConfig.LangugeJSON.game[Number(pos)][LangugeConfig.myLanguge]
            );
            // 多key
            while (str.indexOf("gkey_") != -1) {
                let index_2 = str.indexOf("gkey_");
                let pos_2 = str.substring(index_2 + 5, index_2 + 9);
                str = str.replace(
                    "gkey_" + pos_2,
                    LangugeConfig.LangugeJSON.game[Number(pos_2)][
                    LangugeConfig.myLanguge
                    ]
                );
            }

            if (gKey.indexOf("??") != -1) {
                let strObj = LanguageTool.splitStr(str, "??");
                let before = strObj.str_before;
                let after = strObj.str_after;
                let data = LanguageTool.parseURL(after);
                for (let i = 0; i < 4; i++) {
                    if (data["value" + (i + 1)] && before.indexOf("xxx") != -1) {
                        // 加入key的判断
                        let strValue = data["value" + (i + 1)];
                        let indexValue = strValue.indexOf("gkey_");
                        if (strValue != -1) {
                            let posValue = strValue.substring(
                                indexValue + 5,
                                indexValue + 9
                            );
                            if (posValue <= LangugeConfig.LangugeJSON.game.length - 1) {
                                strValue = strValue.replace(
                                    "gkey_" + posValue,
                                    LangugeConfig.LangugeJSON.game[Number(posValue)][
                                    LangugeConfig.myLanguge
                                    ]
                                );
                            }
                        }
                        before = before.replace("xxx_" + (i + 1), strValue);
                    } else if (data["value" + (i + 1)]) {
                        before = before.replace("xxx_" + (i + 1), "");
                    }
                }
                return before;
            } else {
                return str;
            }
        }
        return gKey
    }

    //更换文字
    // const labelGet = Object.getOwnPropertyDescriptor(
    //     cc.Label.prototype,
    //     "string"
    // ).get;
    // const labelSet = Object.getOwnPropertyDescriptor(
    //     cc.Label.prototype,
    //     "string"
    // ).set;
    Object.defineProperty(cc.Label.prototype, "string", {
        get() {
            if (this.gKey) {
                this._string = gkeyToStr(this.gKey)
            }
            else if (this._string.indexOf("gkey_") != -1) {
                this.gKey = this._string;
                this._string = gkeyToStr(this.gKey)
            }
            return this._string
        },
        set(v) {
            let value
            if (v && v.indexOf("gkey_") != -1) {
                this.gKey = v
                value = gkeyToStr(v)
            } else {
                // 当赋值不存在gkey，将置空原来的gkey缓存，可以正常显示
                this.gKey = undefined
                value = v
            }
            let oldValue = this._string;
            this._string = '' + value;
            if (this._string !== oldValue) {
                this.setVertsDirty();
            }

            this._checkStringEmpty();
        }
    });

    let richTextGet = Object.getOwnPropertyDescriptor(
        cc.RichText.prototype,
        "string"
    ).get;
    Object.defineProperty(cc.RichText.prototype, "string", {
        get() {
            if (this._N$string.indexOf("gkey_") != -1 || this.gKey) {
                if (this._N$string.indexOf("gkey_") != -1) {
                    this.gKey = this._N$string;
                }
                var index = this.gKey.indexOf("gkey_");
                let pos = this.gKey.substring(index + 5, index + 9);
                if (pos <= LangugeConfig.LangugeJSON.game.length - 1) {
                    let str = this.gKey.replace(
                        "gkey_" + pos,
                        LangugeConfig.LangugeJSON.game[Number(pos)][LangugeConfig.myLanguge]
                    );
                    // 多key
                    while (str.indexOf("gkey_") != -1) {
                        let index_2 = str.indexOf("gkey_");
                        let pos_2 = str.substring(index_2 + 5, index_2 + 9);
                        str = str.replace(
                            "gkey_" + pos_2,
                            LangugeConfig.LangugeJSON.game[Number(pos_2)][
                            LangugeConfig.myLanguge
                            ]
                        );
                    }

                    if (this.gKey.indexOf("??") != -1) {
                        let strObj = LanguageTool.splitStr(str, "??");
                        let before = strObj.str_before;
                        let after = strObj.str_after;
                        let data = LanguageTool.parseURL(after);
                        for (let i = 0; i < 4; i++) {
                            if (data["value" + (i + 1)] && before.indexOf("xxx") != -1) {
                                // 加入key的判断
                                let strValue = data["value" + (i + 1)];
                                let indexValue = strValue.indexOf("gkey_");
                                let posValue = strValue.substring(
                                    indexValue + 5,
                                    indexValue + 9
                                );
                                if (posValue <= LangugeConfig.LangugeJSON.game.length - 1) {
                                    strValue = strValue.replace(
                                        "gkey_" + posValue,
                                        LangugeConfig.LangugeJSON.game[Number(posValue)][
                                        LangugeConfig.myLanguge
                                        ]
                                    );
                                }
                                before = before.replace("xxx_" + (i + 1), strValue);
                            } else if (data["value" + (i + 1)]) {
                                before = before.replace("xxx_" + (i + 1), "");
                            }
                        }
                        let isColor = data["color"];
                        let color = isColor ? `<color=${data["color"]}>` : "";
                        let colorEnd = isColor ? "</>" : "";
                        let isBold = data["b"];
                        let b = isBold ? `<b>` : "";
                        let bEnd = isBold ? `</b>` : "";
                        this._N$string = `${b}${color}${before}${colorEnd}${bEnd}`;
                    } else {
                        this._N$string = str;
                    }
                }
            } else {
                this._N$string = this._N$string;
            }
            return richTextGet.call(this);
        },
    });
}
