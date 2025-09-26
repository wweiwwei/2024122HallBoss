import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class BattleAddStateTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**备注*/
	public tip :string;
	/**目标*/
	public target :string;
	/**状态类型*/
	public state :string;
	/**过期方式*/
	public expireType :string;
	/**过期事件目标*/
	public expireEventTarget :string;
	/**过期事件类型*/
	public expireEvent :string;
	/**过期回合数*/
	public expireRound :number;
	/**免疫驱散*/
	public dispelImmune :number;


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
			this.state=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.expireType=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.expireEventTarget=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.expireEvent=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.expireRound=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.dispelImmune=parseInt(strs[8]);
		}
	}


	public create():BattleAddStateTbl
	{
		return new BattleAddStateTbl();
	}
}