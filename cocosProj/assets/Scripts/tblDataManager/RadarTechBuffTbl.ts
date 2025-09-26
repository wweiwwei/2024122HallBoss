import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class RadarTechBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键*/
	public id :number;
	/**科技Id*/
	public techId :number;
	/**科技等级*/
	public techLv :number;
	/**解锁或升级需求*/
	public require :number[]=[];
	/**科技描述*/
	public desc :string;
	/**科技描述*/
	public text :string;
	/**科技Buff*/
	public techBuff :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.techId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.techLv=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.require.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.desc=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.techBuff.push(parseInt(ss[i]));
			}
		}
	}


	public create():RadarTechBuffTbl
	{
		return new RadarTechBuffTbl();
	}
}