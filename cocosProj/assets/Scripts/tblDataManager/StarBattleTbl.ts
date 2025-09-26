import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StarBattleTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**星级*/
	public Star :number;
	/**品质*/
	public Quality :number;
	/**命中*/
	public Hit :number;
	/**闪避*/
	public Agility :number;
	/**暴击*/
	public Crit :number;
	/**增伤*/
	public damage_enforce :number;
	/**减伤*/
	public Defend :number;
	/**战力*/
	public Negotiation :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Star=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Quality=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Hit=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Agility=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Crit=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.damage_enforce=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Defend=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Negotiation=parseInt(strs[8]);
		}
	}


	public create():StarBattleTbl
	{
		return new StarBattleTbl();
	}
}