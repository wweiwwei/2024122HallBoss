import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CollectionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**图鉴名称*/
	public Name :string;
	/**图鉴名称备注*/
	public text1 :string;
	/**图片资源*/
	public Img :string;
	/**品质*/
	public Quality :number;
	/**描述*/
	public Description :string;
	/**描述备注*/
	public text2 :string;
	/**可开出宝箱*/
	public TreasureChest :number[]=[];
	/**权重*/
	public Weight :number[]=[];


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
			this.text1=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.Img=strs[3];
		}
		
		if(str[4]!=null)
		{
			this.Quality=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Description=strs[5];
		}
		
		if(str[6]!=null)
		{
			this.text2=strs[6];
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.TreasureChest.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Weight.push(parseInt(ss[i]));
			}
		}
	}


	public create():CollectionTbl
	{
		return new CollectionTbl();
	}
}