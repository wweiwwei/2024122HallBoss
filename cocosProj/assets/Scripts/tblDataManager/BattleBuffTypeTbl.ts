import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleBuffTypeTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**结算类型*/
	public settlementType :number;
	/**目标类型*/
	public targetType :number;
	/**加成属性类型*/
	public BuffType :number;
	/**加成数值类型*/
	public ValueType :number;
	/**备注*/
	public tip :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.settlementType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.targetType=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.BuffType=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.ValueType=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.tip=strs[5];
		}
	}


	public create():BattleBuffTypeTbl
	{
		return new BattleBuffTypeTbl();
	}
}