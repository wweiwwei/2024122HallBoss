import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleDamageTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**伤害类型*/
	public emitEvent :string;
	/**数值（可用公式）*/
	public value :string;
	/**豁免配置*/
	public exempt :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.tip=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.target=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.emitEvent=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.value=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.exempt=strs[5];
		}
	}


	public create():BattleDamageTbl
	{
		return new BattleDamageTbl();
	}
}