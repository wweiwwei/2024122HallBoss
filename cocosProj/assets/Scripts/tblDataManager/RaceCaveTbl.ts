import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RaceCaveTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**称号等级*/
	public level :number;
	/**品质*/
	public Quality :number;
	/**洞穴名称*/
	public Name :string;
	/**洞穴名称*/
	public text :string;
	/**资源名*/
	public Img :string;
	/**物品ID*/
	public ItemId :number;
	/**每分钟产出*/
	public Produce :number;
	/**守卫怪物*/
	public Guard :number;
	/**积分*/
	public point :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Quality=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Name=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.text=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.Img=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.ItemId=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.Produce=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.Guard=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.point=parseInt(strs[9]);
		}
	}


	public create():RaceCaveTbl
	{
		return new RaceCaveTbl();
	}
}