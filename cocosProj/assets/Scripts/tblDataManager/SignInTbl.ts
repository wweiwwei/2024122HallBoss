import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SignInTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**奖励类型*/
	public rewardID :number;
	/**奖励数量*/
	public rewardCount :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.rewardID=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.rewardCount=parseInt(strs[2]);
		}
	}


	public create():SignInTbl
	{
		return new SignInTbl();
	}
}