import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PlantSeedlingTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**幼苗名字(备注)*/
	public Name :string;
	/**幼苗名字(备注)*/
	public text1 :string;
	/**品质*/
	public Quality :number;
	/**花朵品质权重*/
	public Aptitudes :number[]=[];
	/**生产数量(区间随机)*/
	public YieldCount :number[]=[];
	/**二阶段成长时间(毫秒）*/
	public GrowthTime :number[]=[];
	/**成品(成品ID)*/
	public MadeUpArticlesID :number[]=[];
	/**图片*/
	public Img :string;
	/**种子图片*/
	public Spine :string;
	/**描述*/
	public Description :string;
	/**描述*/
	public text2 :string;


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
			this.Quality=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Aptitudes.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.YieldCount.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.GrowthTime.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.MadeUpArticlesID.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.Img=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.Spine=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.Description=strs[10];
		}
		
		if(str[11]!=null)
		{
			this.text2=strs[11];
		}
	}


	public create():PlantSeedlingTbl
	{
		return new PlantSeedlingTbl();
	}
}