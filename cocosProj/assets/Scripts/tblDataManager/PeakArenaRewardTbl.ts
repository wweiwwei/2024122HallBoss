import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PeakArenaRewardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**赛季*/
	public Season :number;
	/**获胜次数*/
	public Win :number;
	/**金币*/
	public Coin :number;
	/**钻石*/
	public Diamond :number;
	/**物品*/
	public Item :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Season=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Win=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Coin=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Diamond=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
	}


	public create():PeakArenaRewardTbl
	{
		return new PeakArenaRewardTbl();
	}
}