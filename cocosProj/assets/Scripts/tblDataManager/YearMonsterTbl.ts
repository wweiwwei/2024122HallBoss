import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class YearMonsterTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text :string;
	/**资源*/
	public Img :string;
	/**谈判能力*/
	public Negotiation :number;
	/**品质*/
	public Quality :number;
	/**命中*/
	public Hit :number;
	/**闪避*/
	public Agility :number;
	/**暴击*/
	public Crit :number;
	/**减伤*/
	public Defend :number;
	/**攻击*/
	public Attack :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Negotiation=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Quality=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.Hit=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Agility=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Crit=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.Defend=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.Attack=parseInt(strs[10]);
		}
	}


	public create():YearMonsterTbl
	{
		return new YearMonsterTbl();
	}
}