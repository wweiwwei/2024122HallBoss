import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ContinuedPackageTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**连充次数*/
	public num :number;
	/**奖励*/
	public reward :number[]=[];
	/**金币数量*/
	public coin :number;
	/**钻石数量*/
	public diamond :number;
	/**购买要求（粉钻）*/
	public require :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.num=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.coin=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.diamond=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.require=parseInt(strs[5]);
		}
	}


	public create():ContinuedPackageTbl
	{
		return new ContinuedPackageTbl();
	}
}