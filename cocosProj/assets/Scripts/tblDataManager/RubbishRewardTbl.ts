import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RubbishRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**奖励类型*/
	public RewardType :number;
	/**奖励ID*/
	public RewardId :number;
	/**权重*/
	public Weight :number;
	/**数量*/
	public Count :number[]=[];
	/**期望*/
	public qiwang :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.RewardType=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.RewardId=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Weight=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Count.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.qiwang=strs[5];
		}
	}


	public create():RubbishRewardTbl
	{
		return new RubbishRewardTbl();
	}
}