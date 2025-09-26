import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattlePassiveTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**加成属性*/
	public property :string;
	/**数值（可用公式）*/
	public value :string;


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
			this.property=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.value=strs[4];
		}
	}


	public create():BattlePassiveTbl
	{
		return new BattlePassiveTbl();
	}
}