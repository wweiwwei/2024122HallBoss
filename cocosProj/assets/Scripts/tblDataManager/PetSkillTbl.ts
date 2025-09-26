import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class PetSkillTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**名称*/
	public Name :string;
	/**名称*/
	public text1 :string;
	/**图片资源*/
	public Img :string;
	/**解锁资质下限*/
	public AptitudesRequire :number;
	/**品质*/
	public Quality :number;
	/**Buff类型*/
	public BuffType :number[]=[];
	/**描述*/
	public Description :string[]=[];
	/**描述*/
	public text2 :string[]=[];
	/**技能组编号*/
	public skillCode :number;
	/**对应的宠物阶数*/
	public petlevel :number;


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
			this.AptitudesRequire=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.Quality=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.BuffType.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Description.push(ss[i]);
			}
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.text2.push(ss[i]);
			}
		}
		
		if(str[9]!=null)
		{
			this.skillCode=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			this.petlevel=parseInt(strs[10]);
		}
	}


	public create():PetSkillTbl
	{
		return new PetSkillTbl();
	}
}