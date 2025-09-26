import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigTbl extends ConfigBase {
	public constructor() {
		super();
	}
	/**id*/
	public id: number;
	/**属性名*/
	public Name: string;
	/**配置*/
	public Cfg: number[] = [];


	public init(str: string): void {
		var strs: string[] = str.split("	");

		if (str[0] != null) {
			this.id = parseInt(strs[0]);
		}

		if (str[1] != null) {
			this.Name = strs[1];
		}

		if (str[2] != null) {

			var ss: string[] = strs[2].split("|");
			for (var i = 0; i < ss.length; i++) {
				this.Cfg.push(parseInt(ss[i]));
			}
		}
	}


	public create(): ConfigTbl {
		return new ConfigTbl();
	}
}