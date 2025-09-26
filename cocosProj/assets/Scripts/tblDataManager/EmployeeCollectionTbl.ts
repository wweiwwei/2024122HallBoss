import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeCollectionTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**不读*/
	public id :number;
	/**图鉴等级*/
	public level :number;
	/**升级点数要求*/
	public pointRequire :number;
	/**词条1*/
	public buff1 :string[]=[];
	/**词条2*/
	public buff2 :string[]=[];
	/**词条3*/
	public buff3 :string[]=[];
	/**词条4*/
	public buff4 :string[]=[];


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
			this.pointRequire=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff1.push(ss[i]);
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff2.push(ss[i]);
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff3.push(ss[i]);
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.buff4.push(ss[i]);
			}
		}
	}


	public create():EmployeeCollectionTbl
	{
		return new EmployeeCollectionTbl();
	}
}