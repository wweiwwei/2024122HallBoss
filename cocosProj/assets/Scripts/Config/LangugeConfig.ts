export class LangugeConfig {
    // 多语言配置
    public LangugeJSON = {
        game: null,
        gameSprite: null
    }
    public Languge = '';
    public myLanguge = '';
}

/**暴露全局提示 */
declare global {
    /**http通信模块 */
    const LangugeConfig: LangugeConfig;
}
window['LangugeConfig'] = new LangugeConfig();

