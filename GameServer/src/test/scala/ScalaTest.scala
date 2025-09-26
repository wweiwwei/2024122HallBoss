
import com.handsome.game.table.GIndex
import org.scalatest.flatspec._
import org.scalatest.matchers._

class ScalaTest extends AnyFlatSpec with should.Matchers {

    it should "have size 0" in {
        assert(Set.empty.size === 0)
    }

    it should "produce NoSuchElementException when head is invoked" in {
        assertThrows[NoSuchElementException] {
            Set.empty.head
        }
    }

    it should "test" in {
        println(GIndex.buff.propertySection)
        println(GIndex.buff.propertyEffectByBuffType)
    }

    it should "parse" in {


    }


}