export class LanguageTool {
    parseURL(url) { //解析GET请求url上?后的请求参数，将请求参数从url上取下来，放到{}中
        let result = {},
            seg = url.split('&'), len = seg.length, i = 0, s;
        for (; i < len; i++) {
            if (!seg[i]) {
                continue;
            }
            s = seg[i].split('==');
            s[1] = s[1].replace(/%/g, '%25');
            result[s[0]] = decodeURIComponent(s[1]);
        }
        return result;
    }

    splitStr(string, str) { //根据指定字符分割字符串，获取指定字符前后的字符串
        let strObj = { str_before: "", str_after: "" };
        let str_before = string.split(str)[0];
        let str_after = string.split(str)[1];
        //@ts-ignore
        strObj.str_before = str_before;
        //@ts-ignore
        strObj.str_after = str_after;
        return strObj;
    }

    // 获取当前语言
    getLanguage(lan) {
        for (let i in LangugeConfig.LangugeJSON.game[0]) {
            if (i != 'id' && i != 'key') {
                if (lan == i) {
                    return i;
                }
            }
        }
        for (let i in LangugeConfig.LangugeJSON.game[0]) {
            if (i != 'id' && i != 'key') {
                if (lan.indexOf(i) != -1) {
                    return i;
                }
            }
        }
        return 'en';
    }

    /**
     * 返回货币单位符号
     * @returns 
     */
    getCurrencyUnit(): string {
        let lunguage = this.getLanguage(LangugeConfig.myLanguge);
        if (lunguage.indexOf("zh_CN") != -1) {
            // 其余是中文
            return "¥";
        } else {
            // 当前为英文
            return "$";
        }
    }

    // 切换语言
    setLanguage(lan) {
        LangugeConfig.Languge = lan;
        LangugeConfig.myLanguge = this.getLanguage(lan);
        this.updateLanguage();
    }

    loadRes(path, type: typeof cc.Asset = cc.SpriteFrame, succ?: Function, fail?: Function) {
        GAssets.load(path, type, (err, res: any) => {
            if (err) { if (fail) fail(err) }
            if (res) {
                if (succ) succ(res)
            }
        })
    }

    // 开始切换当前多语言
    updateLanguage() {
        cc.director.getScene().children.forEach(m => {
            m.children.forEach(k => {
                this.updateChildren(k);
            })
        })
    }

    updateChildren(k: cc.Node) {
        let num = k.childrenCount; // 有可能等于0
        while (num > 0) {
            num -= 1;
            let _n = k.children[num];
            if (_n == undefined) {
                return;
            }
            this.updateFunction(_n);
            if (_n.childrenCount > 0) {
                this.updateChildren(_n);
            }
        }
        this.updateFunction(k);
    }

    updateFunction(k: cc.Node) {
        if (k.getComponent(cc.Sprite)) {
            let sf = k.getComponent(cc.Sprite).spriteFrame;
            if (sf && sf.name.indexOf('gSKey_') != -1) {
                this.loadRes(`MulTexture/${LangugeConfig.myLanguge}/${sf.name}`, cc.SpriteFrame, (res) => {
                    k.getComponent(cc.Sprite).spriteFrame = res;
                });
            }
        } else if (k.getComponent(cc.Label) || k.getComponent(cc.RichText)) {
            let lb = k.getComponent(cc.Label) || k.getComponent(cc.RichText);
            let gKey = lb["gKey"]; // 之前保存下来的字段
            if (gKey != undefined && gKey.indexOf("gkey_") != -1) {
                let index = gKey.indexOf("gkey_");
                let pos = gKey.substring(index + 5, index + 9);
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
                        let strObj = this.splitStr(str, "??");
                        let before = strObj.str_before;
                        let after = strObj.str_after;
                        let data = this.parseURL(after);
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
                        lb.string = before;
                    } else {
                        lb.string = str;
                    }
                }
            }
        }
    }

    /**
     * 
     * 手动更新多语言图片资源
     * @param sf 出入圖片
     */
    StringSetSprite(sp: cc.Sprite, str: string) {
        this.loadRes(`resources/Multilingual/MulTexture/${LangugeConfig.myLanguge}/${str}`, cc.SpriteFrame, (res) => {
            sp.spriteFrame = res;
        });
    }

    /**
     * 翻译文字
     * @param _string 传入gkey
     * @returns 
     */
    setLabelString(_string, languge = LangugeConfig.myLanguge): string {
        if (_string == null || _string == undefined || _string == "") return "";
        if (_string.indexOf("gkey_") != -1) {
            let index = _string.indexOf("gkey_");
            let pos = _string.substring(index + 5, index + 9);
            if (pos <= LangugeConfig.LangugeJSON.game.length - 1) {
                let str = _string.replace(
                    "gkey_" + pos,
                    LangugeConfig.LangugeJSON.game[Number(pos)][languge]
                );
                // 多key
                while (str.indexOf("gkey_") != -1) {
                    let index_2 = str.indexOf("gkey_");
                    let pos_2 = str.substring(index_2 + 5, index_2 + 9);
                    str = str.replace(
                        "gkey_" + pos_2,
                        LangugeConfig.LangugeJSON.game[Number(pos_2)][languge]
                    );
                }

                if (_string.indexOf("??") != -1) {
                    let strObj = this.splitStr(str, "??");
                    let before = strObj.str_before;
                    let after = strObj.str_after;
                    let data = this.parseURL(after);
                    for (let i = 0; i < 4; i++) {
                        if (data["value" + (i + 1)] && before.indexOf("xxx") != -1) {
                            // 加入key的判断

                            let strValue = data["value" + (i + 1)];
                            let indexValue = strValue.indexOf("gkey_");
                            let posValue = strValue.substring(indexValue + 5, indexValue + 9);
                            if (posValue <= LangugeConfig.LangugeJSON.game.length - 1) {
                                strValue = strValue.replace(
                                    "gkey_" + posValue,
                                    LangugeConfig.LangugeJSON.game[Number(posValue)][languge]
                                );
                            }
                            before = before.replace("xxx_" + (i + 1), strValue);
                        } else if (data["value" + (i + 1)]) {
                            before = before.replace("xxx_" + (i + 1), "");
                        }
                    }
                    _string = before;
                } else {
                    _string = str;
                }
            }
        }
        return _string;
    }

    /**
     * 追加参数
     * @param gkeyStr gkey的值
     * @param paramList 参数列表，依次为value1,value2,...
     */
    paramAppend(gkeyStr: string, paramList: string[]) {
        if (!gkeyStr.match('gkey_')) {
            console.warn('这个字符串似乎不是多语言翻译')
        }
        let lst: string[] = []
        paramList.forEach((item, idx) => {
            if (!(item === null || item === undefined)) {
                let str: string;
                if (item.toString().match("gkey_")) {
                    str = this.setLabelString(item)
                } else {
                    str = item
                }
                if (idx + 1 >= 2) {
                    lst.push(` &&value${idx + 1}==${str}`);
                } else {
                    lst.push(` ??value${idx + 1}==${str}`);
                }
            }
        })
        return `${gkeyStr}${lst.join('')}`
    }
}

/**暴露全局提示 */
declare global {
    /**http通信模块 */
    const LanguageTool: LanguageTool;
}
window['LanguageTool'] = new LanguageTool();
